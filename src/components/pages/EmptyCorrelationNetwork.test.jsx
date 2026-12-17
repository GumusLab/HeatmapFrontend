import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';

import EmptyCorrelationNetwork, {
  hasRenderableCorrelationNetwork,
} from './EmptyCorrelationNetwork';

describe('Empty correlation network handling', () => {
  test('detects an empty correlation network', () => {
    expect(
      hasRenderableCorrelationNetwork({
        nodes: [],
        correlations: [],
      })
    ).toBe(false);
  });

  test('detects nodes without correlations', () => {
    expect(
      hasRenderableCorrelationNetwork({
        nodes: ['A', 'B'],
        correlations: [],
      })
    ).toBe(false);
  });

  test('accepts a populated correlation network', () => {
    expect(
      hasRenderableCorrelationNetwork({
        nodes: ['A', 'B'],
        correlations: [
          {
            gene1: 'A',
            gene2: 'B',
            correlation: 0.95,
          },
        ],
      })
    ).toBe(true);
  });

  test('displays a valid empty result and backend statistics', () => {
    render(
      <EmptyCorrelationNetwork
        clusterName="Cluster 2"
        data={{
          rawResponse: {
            filteredGenes: 6,
            correlationMatrix: {
              totalPairsComputed: 15,
            },
          },
        }}
        onClose={jest.fn()}
      />
    );

    expect(
      screen.getByText('No significant correlations found')
    ).toBeTruthy();

    expect(
      screen.getByText('0 correlations')
    ).toBeTruthy();

    expect(
      screen.getByText('6 genes analyzed · 15 pairs evaluated')
    ).toBeTruthy();
  });

  test('allows the user to return to the heatmap', () => {
    const onClose = jest.fn();

    render(
      <EmptyCorrelationNetwork
        clusterName="Cluster 2"
        data={{}}
        onClose={onClose}
      />
    );

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Back to heatmap',
      })
    );

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test('allows the user to close the network', () => {
    const onClose = jest.fn();

    render(
      <EmptyCorrelationNetwork
        clusterName="Cluster 2"
        data={{}}
        onClose={onClose}
      />
    );

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Close network',
      })
    );

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
