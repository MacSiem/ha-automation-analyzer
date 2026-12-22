// Entry of vendor/chart.trimmed.min.js: only the Chart.js parts the card uses
// (bar, doughnut and line charts, category and linear axes, area fill, legend
// and tooltips). A chart that needs more must register it here; then run
// scripts/build-chart-vendor.mjs and scripts/bundle-chart.mjs.
import {
  Chart, BarController, DoughnutController, LineController,
  ArcElement, BarElement, LineElement, PointElement,
  CategoryScale, LinearScale, Filler, Legend, Tooltip,
} from 'chart.js';

Chart.register(
  BarController, DoughnutController, LineController,
  ArcElement, BarElement, LineElement, PointElement,
  CategoryScale, LinearScale, Filler, Legend, Tooltip,
);

export default Chart;
