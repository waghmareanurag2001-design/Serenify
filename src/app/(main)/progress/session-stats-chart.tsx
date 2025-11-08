"use client"

import * as React from "react"
import { Pie, PieChart, Cell } from "recharts"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart"

const chartData = [
  { type: "Breathing", minutes: 275, fill: "var(--color-breathing)" },
  { type: "Meditation", minutes: 200, fill: "var(--color-meditation)" },
  { type: "Sounds", minutes: 187, fill: "var(--color-sounds)" },
  { type: "Yoga", minutes: 173, fill: "var(--color-yoga)" },
]

const chartConfig = {
  minutes: {
    label: "Minutes",
  },
  breathing: {
    label: "Breathing",
    color: "hsl(var(--chart-1))",
  },
  meditation: {
    label: "Meditation",
    color: "hsl(var(--chart-2))",
  },
  sounds: {
    label: "Sounds",
    color: "hsl(var(--chart-3))",
  },
  yoga: {
    label: "Yoga",
    color: "hsl(var(--chart-4))",
  },
}

export function SessionStatsChart() {
  return (
    <ChartContainer
      config={chartConfig}
      className="mx-auto aspect-square h-full"
    >
      <PieChart>
        <ChartTooltip
          cursor={false}
          content={<ChartTooltipContent hideLabel />}
        />
        <Pie
          data={chartData}
          dataKey="minutes"
          nameKey="type"
          innerRadius={60}
          strokeWidth={5}
        >
           {chartData.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.fill} />
          ))}
        </Pie>
        <ChartLegend
          content={<ChartLegendContent nameKey="type" />}
          className="-translate-y-2 flex-wrap gap-2 [&>*]:basis-1/4 [&>*]:justify-center"
        />
      </PieChart>
    </ChartContainer>
  )
}
