import { LineChart as GiftedLineChart } from "react-native-gifted-charts";
import { TextStyle } from "react-native";
import { colors, fontSizes } from "../theme/theme";

type LineChartProps = {
  labels: string[];
  values: number[];
  /** Line and data point colour. */
  color?: string;
  /** Optional second series aligned to the same labels, e.g. expenses vs income. */
  secondValues?: number[];
  /** Colour of the second series; defaults to the income green. */
  secondColor?: string;
  /** Axis label colour, so the chart can sit on the blue header. */
  labelColor?: string;
  rulesColor?: string;
  height?: number;
};

export function LineChart({
  labels,
  values,
  color = colors.surface,
  secondValues,
  secondColor = colors.income,
  labelColor = colors.textFaint,
  rulesColor = "#E3E8F2",
  height = 160,
}: LineChartProps) {
  const axisLabel: TextStyle = { fontSize: fontSizes.xs, color: labelColor };
  const data = values.map((value, index) => ({ value, label: labels[index] ?? "" }));
  const data2 = secondValues?.map((value) => ({ value }));
  const peak = Math.max(values.length > 0 ? Math.max(...values) : 0, ...(secondValues ?? []));

  return (
    <GiftedLineChart
      data={data}
      data2={data2}
      color2={secondColor}
      thickness2={3}
      dataPointsColor2={secondColor}
      dataPointsRadius2={4}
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
