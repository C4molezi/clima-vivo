export function renderTemperatureChart(canvas, points) {
  const context = canvas?.getContext?.("2d");
  if (!context || !Array.isArray(points) || points.length === 0) return;

  const styles = getComputedStyle(document.documentElement);
  const accent = styles.getPropertyValue("--accent").trim() || "#c5f36b";
  const muted = styles.getPropertyValue("--muted").trim() || "#9ba5ba";
  const line = styles.getPropertyValue("--line").trim() || "rgba(255,255,255,.1)";
  const width = Math.max(280, canvas.getBoundingClientRect().width);
  const height = 210;
  const ratio = window.devicePixelRatio || 1;

  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.clearRect(0, 0, width, height);

  const values = points.map((point) => point.temperature);
  const minimum = Math.floor(Math.min(...values) - 2);
  const maximum = Math.ceil(Math.max(...values) + 2);
  const range = Math.max(1, maximum - minimum);
  const padding = { top: 22, right: 18, bottom: 36, left: 34 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  context.font = "11px sans-serif";
  context.textAlign = "right";
  context.fillStyle = muted;
  context.strokeStyle = line;
  context.lineWidth = 1;

  for (let step = 0; step <= 2; step += 1) {
    const value = maximum - (range / 2) * step;
    const y = padding.top + (chartHeight / 2) * step;

    context.beginPath();
    context.moveTo(padding.left, y);
    context.lineTo(width - padding.right, y);
    context.stroke();
    context.fillText(Math.round(value) + "°", padding.left - 8, y + 4);
  }

  const coordinates = points.map((point, index) => ({
    x: padding.left + (points.length === 1 ? chartWidth / 2 : chartWidth * index / (points.length - 1)),
    y: padding.top + ((maximum - point.temperature) / range) * chartHeight
  }));

  context.beginPath();
  coordinates.forEach((point, index) => {
    if (index === 0) context.moveTo(point.x, point.y);
    else context.lineTo(point.x, point.y);
  });
  context.strokeStyle = accent;
  context.lineWidth = 3;
  context.lineJoin = "round";
  context.lineCap = "round";
  context.stroke();

  coordinates.forEach((point, index) => {
    context.beginPath();
    context.arc(point.x, point.y, 3.5, 0, Math.PI * 2);
    context.fillStyle = accent;
    context.fill();

    if (index % 2 === 0 || index === points.length - 1) {
      context.textAlign = "center";
      context.fillStyle = muted;
      context.fillText(points[index].hour, point.x, height - 12);
    }
  });

  canvas.setAttribute(
    "aria-label",
    "Variação de temperatura nas próximas horas: " +
      points.map((point) => point.hour + ", " + Math.round(point.temperature) + " graus").join("; ")
  );
}
