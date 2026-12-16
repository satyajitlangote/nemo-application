import { LineChart as GiftedLineChart } from "react-native-gifted-charts";
import { TextStyle } from "react-native";
import { colors, fontSizes } from "../theme/theme";

type LineChartProps = {
  labels: string[];
  values: number[];
  /** Line and data point colour. */
  color?: string;
  /** Axis label colour, so the chart can sit on the blue header. */
  labelColor?: string;
  rulesColor?: string;
  height?: number;
};

export function LineChart({
  labels,
  values,
  color = colors.surface,
  labelColor = colors.textFaint,
  rulesColor = "#E3E8F2",
  height = 160,
}: LineChartProps) {
  const axisLabel: TextStyle = { fontSize: fontSizes.xs, color: labelColor };
  const data = values.map((value, index) => ({ value, label: labels[index] ?? "" }));
  const peak = values.length > 0 ? Math.max(...values) : 0;

  return (
    <GiftedLineChart
      data={data}
      height={height}
      thickness={3}
      color={color}
      dataPointsColor={color}
      dataPointsRadius={4}
      noOfSections={4}
      maxValue={peak}
      rulesType="dashed"
      rulesColor={rulesColor}
      // The library cannot format axis numbers as INR, so we hide them rather
      // than show unformatted money. Exact figures live in the labels above.
      hideYAxisText
      xAxisLabelTextStyle={axisLabel}
      adjustToWidth
    />
  );
}
