"use client"

import { TrendingUp } from "lucide-react"
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"

const chartData = [
  { date: "2024-07-01", mood: 3 },
  { date: "2024-07-02", mood: 4 },
  { date: "2024-07-03", mood: 2 },
  { date: "2024-07-04", mood: 5 },
  { date: "2024-07-05", mood: 3 },
  { date: "2024-07-06", mood: 4 },
  { date: "2024-07-07", mood: 3 },
  { date: "2024-07-08", mood: 5 },
  { date: "2024-07-09", mood: 4 },
  { date: "2024-07-10", mood: 2 },
  { date: "2024-07-11", mood: 3 },
  { date: "2024-07-12", mood: 4 },
  { date: "2024-07-13", mood: 5 },
  { date: "2024-07-14", mood: 4 },
]

const chartConfig = {
  mood: {
    label: "Mood Score",
    color: "hsl(var(--primary))",
  },
}

export function MoodTrendsChart() {
  return (
    <ChartContainer config={chartConfig} className="h-full w-full">
      <LineChart
        accessibilityLayer
        data={chartData}
        margin={{
          top: 10,
          right: 10,
          left: 10,
          bottom: 10,
        }}
      >
        <CartesianGrid vertical={false} />
         <XAxis
          dataKey="date"
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })}
        />
        <YAxis
          domain={[1, 5]}
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          tickFormatter={(value) => {
            const labels = ["", "Low", "Mid", "Good", "Great", "Excellent"];
            return labels[value];
          }}
        />
        <ChartTooltip
          cursor={false}
          content={<ChartTooltipContent 
            labelFormatter={(label, payload) => new Date(payload[0]?.payload.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            indicator="line" 
          />}
        />
        <Line
          dataKey="mood"
          type="monotone"
          stroke="var(--color-mood)"
          strokeWidth={3}
          dot={{
            fill: "var(--color-mood)",
            r: 4,
          }}
          activeDot={{
            r: 6,
          }}
        />
      </LineChart>
    </ChartContainer>
  )
}
