import type { WorkflowHistoryState } from './history';
import type { WorkflowAction } from './types';

export type ImportedWorkflowReplayPhase =
    | 'waiting_for_baseline'
    | 'running_action'
    | 'ready_for_next_action'
    | 'completed'
    | 'failed';

export interface ImportedWorkflowReplay<TSnapshot> {
    actions: WorkflowAction[];

    preImportSnapshot: TSnapshot;

    baselineDataStateVersion: number;

    preImportWorkflowHistory: WorkflowHistoryState;

    preImportUndoStack: TSnapshot[];

    preImportRedoStack: TSnapshot[];

    phase: ImportedWorkflowReplayPhase;

    index: number;
}

export interface ImportedWorkflowReplayCapture<TSnapshot> {
    analysisSnapshot: TSnapshot;

    workflowHistory: WorkflowHistoryState;

    undoStack: TSnapshot[];

    redoStack: TSnapshot[];
}

export type ImportedWorkflowReplayPreparation<TSnapshot> =
    | {
        status: 'empty';
    }
    | {
        status: 'already_running';
    }
    | {
        status: 'ready';
        replay: ImportedWorkflowReplay<TSnapshot>;
    };

export interface PrepareImportedWorkflowReplayInput<TSnapshot> {
    actions: WorkflowAction[];

    existingReplay: ImportedWorkflowReplay<TSnapshot> | null;

    baselineDataStateVersion: number;

    captureState: () => ImportedWorkflowReplayCapture<TSnapshot>;
}

const isReplayActive = <TSnapshot,>(
    replay: ImportedWorkflowReplay<TSnapshot> | null
): boolean => {
    return (
        replay !== null &&
        (
            replay.phase === 'waiting_for_baseline' ||
            replay.phase === 'running_action' ||
            replay.phase === 'ready_for_next_action'
        )
    );
};

/**
 * Prepare an imported workflow replay.
 *
 * Important:
 * - Empty workflows are ignored.
 * - An active replay cannot be overwritten.
 * - State capture happens only after the active-replay guard.
 * - Snapshot objects are intentionally preserved by reference.
 * - Their containing Undo/Redo arrays are independently copied.
 */
export function prepareImportedWorkflowReplay<TSnapshot>(
    input: PrepareImportedWorkflowReplayInput<TSnapshot>
): ImportedWorkflowReplayPreparation<TSnapshot> {

    if (input.actions.length === 0) {
        return {
            status: 'empty'
        };
    }

    if (isReplayActive(input.existingReplay)) {
        return {
            status: 'already_running'
        };
    }

    // Capture only after confirming that no replay is active.
    const captured = input.captureState();

    const replay: ImportedWorkflowReplay<TSnapshot> = {
        actions: [...input.actions],

        preImportSnapshot: captured.analysisSnapshot,

        baselineDataStateVersion:
            input.baselineDataStateVersion,

        preImportWorkflowHistory: {
            actions: [...captured.workflowHistory.actions],
            cursor: captured.workflowHistory.cursor
        },

        preImportUndoStack: [
            ...captured.undoStack
        ],

        preImportRedoStack: [
            ...captured.redoStack
        ],

        phase: 'waiting_for_baseline',

        index: 0
    };

    return {
        status: 'ready',
        replay
    };
}
