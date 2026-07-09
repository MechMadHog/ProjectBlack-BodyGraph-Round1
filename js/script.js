const goalWeight = 240.0;

const data = [
  { date: "2026-04-29", label: "Wed, 29 Apr 2026", short: "29 Apr", weight: 287.1 },
  { date: "2026-05-06", label: "Wed, 6 May 2026", short: "6 May", weight: 272.6 },
  { date: "2026-05-13", label: "Wed, 13 May 2026", short: "13 May", weight: 268.4 },
  { date: "2026-05-20", label: "Wed, 20 May 2026", short: "20 May", weight: 262.2 },
  { date: "2026-05-27", label: "Wed, 27 May 2026", short: "27 May", weight: 254.1 },
  { date: "2026-06-03", label: "Wed, 3 Jun 2026", short: "3 Jun", weight: 250.8 },
  { date: "2026-06-10", label: "Wed, 10 Jun 2026", short: "10 Jun", weight: 246.4 },
  { date: "2026-06-17", label: "Wed, 17 Jun 2026", short: "17 Jun", weight: 239.6 },
  { date: "2026-06-24", label: "Wed, 24 Jun 2026", short: "24 Jun", weight: 237.9 },
  { date: "2026-07-01", label: "Wed, 1 Jul 2026", short: "1 Jul", weight: 248.4 },
  { date: "2026-07-08", label: "Wed, 8 Jul 2026", short: "8 Jul", weight: 245.7 }
];

const parseDate = d3.timeParse("%Y-%m-%d");

data.forEach(d => {
  d.parsedDate = parseDate(d.date);
});

const startWeightValue = data[0].weight;

const tooltip = d3.select("body")
  .append("div")
  .attr("class", "tooltip");

document.getElementById("startWeight").textContent = `${data[0].weight.toFixed(2)} lbs`;
document.getElementById("currentWeight").textContent = `${data[data.length - 1].weight.toFixed(2)} lbs`;
document.getElementById("goalWeight").textContent = `${goalWeight.toFixed(2)} lbs`;

const svg = d3.select("#weightChart");
const width = 860;
const height = 360;
const margin = { top: 30, right: 30, bottom: 45, left: 55 };

svg.attr("viewBox", `0 0 ${width} ${height}`);

const x = d3.scaleTime()
  .domain(d3.extent(data, d => d.parsedDate))
  .range([margin.left, width - margin.right]);

const y = d3.scaleLinear()
  .domain([230, 290])
  .range([height - margin.bottom, margin.top]);

svg.append("g")
  .attr("class", "grid")
  .attr("transform", `translate(${margin.left},0)`)
  .call(
    d3.axisLeft(y)
      .ticks(6)
      .tickSize(-(width - margin.left - margin.right))
      .tickFormat("")
  );

svg.append("g")
  .attr("class", "axis")
  .attr("transform", `translate(0,${height - margin.bottom})`)
  .call(
    d3.axisBottom(x)
      .tickValues(data.map(d => d.parsedDate))
      .tickFormat((d, i) => data[i].short)
  );

svg.append("g")
  .attr("class", "axis")
  .attr("transform", `translate(${margin.left},0)`)
  .call(
    d3.axisLeft(y)
      .ticks(6)
      .tickFormat(d => `${d} lbs`)
  );

const line = d3.line()
  .x(d => x(d.parsedDate))
  .y(d => y(d.weight))
  .curve(d3.curveMonotoneX);

svg.append("path")
  .datum(data)
  .attr("class", "line")
  .attr("d", line);

svg.selectAll(".dot")
  .data(data)
  .enter()
  .append("circle")
  .attr("class", "dot")
  .attr("cx", d => x(d.parsedDate))
  .attr("cy", d => y(d.weight))
  .attr("r", 6)
  .on("mouseenter", function (event, d) {
    const totalChange = d.weight - startWeightValue;
    const changePrefix = totalChange <= 0 ? "-" : "+";

    d3.select(this)
      .transition()
      .duration(120)
      .attr("r", 8);

    tooltip
      .style("opacity", 1)
      .html(`
        <strong>${d.label}</strong><br>
        ${d.weight.toFixed(2)} lbs<br>
        ${changePrefix}${Math.abs(totalChange).toFixed(2)} lbs total
      `);
  })
  .on("mousemove", function (event) {
    tooltip
      .style("left", `${event.clientX}px`)
      .style("top", `${event.clientY - 14}px`);
  })
  .on("mouseleave", function () {
    d3.select(this)
      .transition()
      .duration(120)
      .attr("r", 6);

    tooltip.style("opacity", 0);
  });

const list = d3.select("#weighinList");

list.selectAll(".weighin-row")
  .data([...data].reverse())
  .enter()
  .append("div")
  .attr("class", "weighin-row")
  .html(d => `
    <div>
      <div class="date-main">${d.label}</div>
      <div class="date-sub">${d.short}</div>
    </div>
    <div class="weight">${d.weight.toFixed(2)} lbs</div>
  `);