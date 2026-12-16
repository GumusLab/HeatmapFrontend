import {
    prepareImportedWorkflowReplay
} from './importedReplay';

import type {
    ImportedWorkflowReplay,
    ImportedWorkflowReplayPhase
} from './importedReplay';

import type { WorkflowAction } from './types';


const createAction = (id: string): WorkflowAction => ({
    id,
    type: 'filter',
    source: 'gui',
    label: `Test action ${id}`,
    parameters: {
        field: 'condition',
        value: 'treated'
    },
    createdAt: '2026-12-14T12:00:00.000Z'
});


const createExistingReplay = (
    phase: ImportedWorkflowReplayPhase
): ImportedWorkflowReplay<object> => ({
    actions: [],
    preImportSnapshot: { name: 'existing' },
    baselineDataStateVersion: 5,
    preImportWorkflowHistory: {
        actions: [],
        cursor: 0
    },
    preImportUndoStack: [],
    preImportRedoStack: [],
    phase,
    index: 0
});


describe('prepareImportedWorkflowReplay', () => {

    test('ignores an empty workflow without capturing state', () => {
        const captureState = jest.fn();

        const result = prepareImportedWorkflowReplay({
            actions: [],
            existingReplay: null,
            baselineDataStateVersion: 5,
            captureState
        });

        expect(result).toEqual({
            status: 'empty'
        });

        expect(captureState).not.toHaveBeenCalled();
    });


    test.each([
        'waiting_for_baseline',
        'running_action',
        'ready_for_next_action'
    ] as ImportedWorkflowReplayPhase[])(
        'rejects another replay during phase: %s',
        (phase) => {
            const existingReplay =
                createExistingReplay(phase);

            const captureState = jest.fn();

            const result = prepareImportedWorkflowReplay({
                actions: [createAction('new')],
                existingReplay,
                baselineDataStateVersion: 6,
                captureState
            });

            expect(result).toEqual({
                status: 'already_running'
            });

            expect(captureState).not.toHaveBeenCalled();

            expect(existingReplay.phase).toBe(phase);
        }
    );


    test.each([
        'completed',
        'failed'
    ] as ImportedWorkflowReplayPhase[])(
        'allows a new replay after phase: %s',
        (phase) => {
            const existingReplay =
                createExistingReplay(phase);

            const captureState = jest.fn(() => ({
                analysisSnapshot: { name: 'original' },
                workflowHistory: {
                    actions: [],
                    cursor: 0
                },
                undoStack: [],
                redoStack: []
            }));

            const result = prepareImportedWorkflowReplay({
                actions: [createAction('retry')],
                existingReplay,
                baselineDataStateVersion: 8,
                captureState
            });

            expect(result.status).toBe('ready');

            if (result.status !== 'ready') {
                throw new Error('Expected replay preparation to succeed.');
            }

            expect(result.replay.phase).toBe(
                'waiting_for_baseline'
            );

            expect(result.replay.index).toBe(0);

            expect(result.replay.baselineDataStateVersion).toBe(8);

            expect(captureState).toHaveBeenCalledTimes(1);
        }
    );


    test('preserves original snapshots and independently copies history arrays', () => {
        const analysisSnapshot = {
            name: 'original analysis'
        };

        const undoSnapshot = {
            name: 'undo snapshot'
        };

        const redoSnapshot = {
            name: 'redo snapshot'
        };

        const historyAction1 = createAction('history-1');
        const historyAction2 = createAction('history-2');

        const workflowHistory = {
            actions: [
                historyAction1,
                historyAction2
            ],
            cursor: 1
        };

        const undoStack = [undoSnapshot];
        const redoStack = [redoSnapshot];

        const importedActions = [
            createAction('import-1'),
            createAction('import-2')
        ];

        const result = prepareImportedWorkflowReplay({
            actions: importedActions,
            existingReplay: null,
            baselineDataStateVersion: 12,

            captureState: () => ({
                analysisSnapshot,
                workflowHistory,
                undoStack,
                redoStack
            })
        });

        expect(result.status).toBe('ready');

        if (result.status !== 'ready') {
            throw new Error('Expected replay preparation to succeed.');
        }

        const replay = result.replay;

        // The potentially large analysis snapshot is not cloned.
        expect(replay.preImportSnapshot).toBe(
            analysisSnapshot
        );

        // Imported actions are copied into a new array.
        expect(replay.actions).not.toBe(importedActions);
        expect(replay.actions).toEqual(importedActions);

        // Workflow history is independently preserved.
        expect(replay.preImportWorkflowHistory).not.toBe(
            workflowHistory
        );

        expect(replay.preImportWorkflowHistory.actions).not.toBe(
            workflowHistory.actions
        );

        expect(replay.preImportWorkflowHistory.actions).toEqual(
            workflowHistory.actions
        );

        expect(replay.preImportWorkflowHistory.cursor).toBe(1);

        // Undo and Redo arrays are independently copied.
        expect(replay.preImportUndoStack).not.toBe(undoStack);
        expect(replay.preImportRedoStack).not.toBe(redoStack);

        expect(replay.preImportUndoStack[0]).toBe(
            undoSnapshot
        );

        expect(replay.preImportRedoStack[0]).toBe(
            redoSnapshot
        );

        // Modifying the replay arrays must not modify the originals.
        replay.preImportUndoStack.push({
            name: 'additional undo snapshot'
        });

        replay.preImportRedoStack.length = 0;

        replay.preImportWorkflowHistory.actions.pop();

        replay.actions.pop();

        expect(undoStack).toHaveLength(1);
        expect(redoStack).toHaveLength(1);

        expect(workflowHistory.actions).toHaveLength(2);
        expect(importedActions).toHaveLength(2);
    });


    test('initializes replay with the correct baseline and index', () => {
        const result = prepareImportedWorkflowReplay({
            actions: [
                createAction('first'),
                createAction('second')
            ],
            existingReplay: null,
            baselineDataStateVersion: 25,

            captureState: () => ({
                analysisSnapshot: { name: 'snapshot' },
                workflowHistory: {
                    actions: [],
                    cursor: 0
                },
                undoStack: [],
                redoStack: []
            })
        });

        expect(result.status).toBe('ready');

        if (result.status !== 'ready') {
            throw new Error('Expected replay preparation to succeed.');
        }

        expect(result.replay.phase).toBe(
            'waiting_for_baseline'
        );

        expect(result.replay.index).toBe(0);

        expect(result.replay.actions).toHaveLength(2);

        expect(result.replay.baselineDataStateVersion).toBe(25);
    });

});
