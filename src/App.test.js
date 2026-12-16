import { render, screen } from '@testing-library/react';
import App from './App';

// Isolate WebGL while preserving the homepage sidebar content.
jest.mock('./HeatmapWrapper', () => ({
  __esModule: true,
  default: function MockHeatmapWrapper({
    sidebarTopContent
  }) {
    return sidebarTopContent || null;
  }
}));

// Mock routes unrelated to the homepage and application shell.
jest.mock('./components/pages/Contact', () => ({
  __esModule: true,
  default: () => null
}));

jest.mock('./components/pages/About', () => ({
  __esModule: true,
  default: () => null
}));

jest.mock('./components/pages/Footer', () => ({
  __esModule: true,
  default: () => null
}));

jest.mock('./components/pages/SampleData', () => ({
  __esModule: true,
  default: () => null
}));

jest.mock('./components/pages/Example', () => ({
  __esModule: true,
  default: () => null
}));

jest.mock('./components/pages/HeatmapPage', () => ({
  __esModule: true,
  default: () => null
}));

jest.mock('./components/pages/ExampleHeatmapPage', () => ({
  __esModule: true,
  default: () => null
}));

jest.mock('./components/pages/NetworkVisualizationPage', () => ({
  __esModule: true,
  default: () => null
}));

// Isolate Google Analytics.
jest.mock('./utils/analytics', () => ({
  initializeGA: jest.fn(),
  trackPageView: jest.fn()
}));

describe('ClusterChirp application', () => {

  test('renders the application header and navigation', () => {
    render(<App />);

    expect(
      screen.getByRole('link', {
        name: /go to clusterchirp home/i
      })
    ).toBeInTheDocument();

    expect(
      screen.getByRole('link', { name: /^home$/i })
    ).toBeInTheDocument();

    expect(
      screen.getByRole('link', { name: /^examples$/i })
    ).toBeInTheDocument();

    expect(
      screen.getByRole('link', { name: /^contact$/i })
    ).toBeInTheDocument();

    expect(
      screen.getByRole('link', { name: /tutorial\/faq/i })
    ).toBeInTheDocument();
  });

  test('renders the homepage upload and data format controls', () => {
    render(<App />);

    expect(
      screen.getByText('Upload Data')
    ).toBeInTheDocument();

    expect(
      screen.getByText('Data Format')
    ).toBeInTheDocument();
  });

});
