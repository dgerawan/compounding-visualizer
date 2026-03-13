"use client";

import { useMemo, useState } from "react";
import {
LineChart,
Line,
XAxis,
YAxis,
CartesianGrid,
Tooltip,
ResponsiveContainer,
Legend
} from "recharts";

type Mode = "none" | "simple" | "compound";

type Row = {
year: number;
balance: number;
delayedBalance: number;
contributions: number;
delayedContributions: number;
};

function formatMoney(n: number) {
return new Intl.NumberFormat("en-US", {
style: "currency",
currency: "USD",
maximumFractionDigits: 0
}).format(n);
}

function futureValueOfAnnualContributions(
annualContribution: number,
annualRate: number,
years: number,
mode: Mode
) {
if (years <= 0) return 0;

if (mode === "none") return annualContribution * years;

if (mode === "compound") {
if (annualRate === 0) return annualContribution * years;
return annualContribution * (((1 + annualRate) ** years - 1) / annualRate);
}

let total = 0;
for (let i = 0; i < years; i++) {
total += annualContribution * (1 + annualRate * (years - 1 - i));
}
return total;
}

function principalValue(
principal: number,
annualRate: number,
years: number,
mode: Mode
) {
if (mode === "none") return principal;
if (mode === "simple") return principal * (1 + annualRate * years);
return principal * (1 + annualRate) ** years;
}

function buildComparisonData(
principal: number,
annualRatePct: number,
years: number,
monthlyContribution: number,
delayYears: number,
mode: Mode
): Row[] {
const r = annualRatePct / 100;
const annualContribution = monthlyContribution * 12;
const rows: Row[] = [];

for (let year = 0; year <= years; year++) {

const startPrincipal = principalValue(principal, r, year, mode);

const startContrib = futureValueOfAnnualContributions(
annualContribution,
r,
year,
mode
);

const balance = startPrincipal + startContrib;

const contributions = principal + annualContribution * year;

const activeYears = Math.max(0, year - delayYears);

const delayedBalance = futureValueOfAnnualContributions(
annualContribution,
r,
activeYears,
mode
);

const delayedContributions = annualContribution * activeYears;

rows.push({
year,
balance: Math.round(balance),
delayedBalance: Math.round(delayedBalance),
contributions: Math.round(contributions),
delayedContributions: Math.round(delayedContributions)
});
}

return rows;
}

export default function Page() {

const [principal,setPrincipal] = useState(10000);
const [rate,setRate] = useState(8);
const [years,setYears] = useState(30);
const [monthlyContribution,setMonthlyContribution] = useState(500);
const [delayYears,setDelayYears] = useState(10);
const [mode,setMode] = useState<Mode>("compound");

const data = useMemo(() =>
buildComparisonData(
principal,
rate,
years,
monthlyContribution,
delayYears,
mode
),
[principal,rate,years,monthlyContribution,delayYears,mode]);

const final = data[data.length-1];

const missedWealth = final.balance - final.delayedBalance;
const missedContributions =
final.contributions - final.delayedContributions;

return (

<main className="page">

<h1 className="title">Compounding Interest Visualizer</h1>

<p className="subtitle">
Compare starting early versus starting later and switch between
no interest, simple interest, and compound interest.
</p>

<div className="layout">

{/* INPUT PANEL */}

<section className="panel">

<h2>Quick scenario</h2>

<div className="presetRow">

<button onClick={()=>setDelayYears(0)}>
Start at 25
</button>

<button onClick={()=>setDelayYears(10)}>
Start at 35
</button>

</div>

<h2>Growth model</h2>

<div className="presetRow">

<button
className={mode==="none"?"active":""}
onClick={()=>setMode("none")}
>
No interest
</button>

<button
className={mode==="simple"?"active":""}
onClick={()=>setMode("simple")}
>
Simple
</button>

<button
className={mode==="compound"?"active":""}
onClick={()=>setMode("compound")}
>
Compound
</button>

</div>

<label className="field">
<span>Starting amount</span>
<input
type="number"
value={principal}
onChange={(e)=>setPrincipal(Number(e.target.value)||0)}
/>
</label>

<label className="field">
<span>Annual return: {rate}%</span>
<input
type="range"
min="0"
max="20"
step="0.25"
value={rate}
onChange={(e)=>setRate(Number(e.target.value))}
/>
</label>

<label className="field">
<span>Years invested: {years}</span>
<input
type="range"
min="5"
max="50"
step="1"
value={years}
onChange={(e)=>setYears(Number(e.target.value))}
/>
</label>

<label className="field">
<span>Delay starting: {delayYears} years</span>
<input
type="range"
min="0"
max="20"
step="1"
value={delayYears}
onChange={(e)=>setDelayYears(Number(e.target.value))}
/>
</label>

<label className="field">
<span>Monthly contribution</span>
<input
type="number"
value={monthlyContribution}
onChange={(e)=>
setMonthlyContribution(Number(e.target.value)||0)}
/>
</label>

</section>

{/* RESULTS PANEL */}

<section>

<div className="cards">

<div className="card">
<div className="label">Start now</div>
<div className="value">{formatMoney(final.balance)}</div>
</div>

<div className="card">
<div className="label">Start later</div>
<div className="value">{formatMoney(final.delayedBalance)}</div>
</div>

<div className="card">
<div className="label">Lost by waiting</div>
<div className="value">{formatMoney(missedWealth)}</div>
</div>

<div className="card">
<div className="label">Extra contributions</div>
<div className="value">{formatMoney(missedContributions)}</div>
</div>

</div>

<div className="chartBox">

<h2>Start now vs start later</h2>

<div className="chartWrap">

<ResponsiveContainer width="100%" height="100%">

<LineChart data={data}>

<CartesianGrid strokeDasharray="3 3" />

<XAxis dataKey="year"/>

<YAxis
width={70}
tickFormatter={(v)=>"$"+Math.round(v/1000)+"k"}
/>

<Tooltip
formatter={(value:number)=>formatMoney(value)}
/>

<Legend/>

<Line
type="monotone"
dataKey="contributions"
strokeWidth={2}
dot={false}
name="Now contrib"
/>

<Line
type="monotone"
dataKey="balance"
strokeWidth={4}
dot={false}
name="Now value"
/>

<Line
type="monotone"
dataKey="delayedContributions"
strokeDasharray="6 6"
dot={false}
name="Later contrib"
/>

<Line
type="monotone"
dataKey="delayedBalance"
strokeDasharray="6 6"
strokeWidth={4}
dot={false}
name="Later value"
/>

</LineChart>

</ResponsiveContainer>

</div>

</div>

</section>

</div>

<style jsx global>{`

body{
font-family:Arial, sans-serif;
background:#f7f7f7;
}

.page{
max-width:1150px;
margin:auto;
padding:30px 20px;
}

.title{
font-size:32px;
margin-bottom:6px;
}

.subtitle{
color:#555;
margin-bottom:24px;
}

.layout{
display:grid;
grid-template-columns:340px 1fr;
gap:22px;
}

.panel{
background:white;
padding:20px;
border-radius:14px;
border:1px solid #ddd;
}

.field{
display:block;
margin-bottom:16px;
}

.field span{
display:block;
font-size:14px;
margin-bottom:6px;
}

input{
width:100%;
padding:8px;
}

.presetRow{
display:flex;
gap:8px;
margin-bottom:14px;
}

button{
padding:8px 12px;
border-radius:10px;
border:1px solid #ccc;
background:white;
cursor:pointer;
}

button.active{
border-color:#111;
font-weight:bold;
}

.cards{
display:grid;
grid-template-columns:repeat(4,1fr);
gap:14px;
margin-bottom:20px;
}

.card{
background:white;
padding:16px;
border-radius:14px;
border:1px solid #ddd;
}

.label{
font-size:13px;
color:#666;
margin-bottom:4px;
}

.value{
font-size:26px;
font-weight:bold;
}

.chartBox{
background:white;
padding:18px;
border-radius:14px;
border:1px solid #ddd;
}

.chartWrap{
height:420px;
}

@media(max-width:768px){

.layout{
grid-template-columns:1fr;
}

.cards{
grid-template-columns:1fr 1fr;
}

}

`}</style>

</main>
);
}