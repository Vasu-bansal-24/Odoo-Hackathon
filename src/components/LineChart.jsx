import React, { useEffect, useRef } from 'react';

const LineChart = ({ data }) => {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;

        // Clear canvas
        ctx.clearRect(0, 0, width, height);

        // Calculate scales
        const padding = 40;
        const chartWidth = width - padding * 2;
        const chartHeight = height - padding * 2;

        const maxValue = Math.max(...data.map(d => d.value));
        const minValue = Math.min(...data.map(d => d.value));
        const valueRange = maxValue - minValue;

        const xStep = chartWidth / (data.length - 1);

        // Draw grid lines
        ctx.strokeStyle = '#E5E7EB';
        ctx.lineWidth = 1;

        for (let i = 0; i <= 4; i++) {
            const y = padding + (chartHeight / 4) * i;
            ctx.beginPath();
            ctx.moveTo(padding, y);
            ctx.lineTo(width - padding, y);
            ctx.stroke();

            // Draw Y-axis labels
            const value = maxValue - (valueRange / 4) * i;
            ctx.fillStyle = '#9CA3AF';
            ctx.font = '11px Inter';
            ctx.textAlign = 'right';
            ctx.fillText(value.toFixed(0) + '%', padding - 10, y + 4);
        }

        // Draw X-axis labels
        ctx.fillStyle = '#9CA3AF';
        ctx.font = '11px Inter';
        ctx.textAlign = 'center';
        data.forEach((point, i) => {
            if (i % 1 === 0) {
                const x = padding + xStep * i;
                ctx.fillText(point.year, x, height - padding + 20);
            }
        });

        // Draw line with gradient
        const gradient = ctx.createLinearGradient(padding, 0, width - padding, 0);
        gradient.addColorStop(0, '#3B82F6');
        gradient.addColorStop(1, '#60A5FA');

        ctx.strokeStyle = gradient;
        ctx.lineWidth = 3;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';

        ctx.beginPath();
        data.forEach((point, i) => {
            const x = padding + xStep * i;
            const y = padding + chartHeight - ((point.value - minValue) / valueRange) * chartHeight;

            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });
        ctx.stroke();

        // Draw area fill
        const areaGradient = ctx.createLinearGradient(0, padding, 0, height - padding);
        areaGradient.addColorStop(0, 'rgba(59, 130, 246, 0.15)');
        areaGradient.addColorStop(1, 'rgba(59, 130, 246, 0.01)');

        ctx.fillStyle = areaGradient;
        ctx.beginPath();
        data.forEach((point, i) => {
            const x = padding + xStep * i;
            const y = padding + chartHeight - ((point.value - minValue) / valueRange) * chartHeight;

            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });
        ctx.lineTo(width - padding, height - padding);
        ctx.lineTo(padding, height - padding);
        ctx.closePath();
        ctx.fill();

        // Draw points
        data.forEach((point, i) => {
            const x = padding + xStep * i;
            const y = padding + chartHeight - ((point.value - minValue) / valueRange) * chartHeight;

            ctx.beginPath();
            ctx.arc(x, y, 4, 0, Math.PI * 2);
            ctx.fillStyle = '#3B82F6';
            ctx.fill();
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 2;
            ctx.stroke();
        });

    }, [data]);

    return (
        <canvas
            ref={canvasRef}
            width={700}
            height={280}
            style={{ width: '100%', height: '100%' }}
        />
    );
};

export default LineChart;
