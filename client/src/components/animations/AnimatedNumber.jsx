import { useState, useEffect, useRef } from "react";

export default function AnimatedNumber({ children: value, duration = 1500 }) {
    const [number, setNumber] = useState(1);
    const current = useRef(1);

    useEffect(() => {
        const start = current.current;
        const end = Number(value);
        const startTime = performance.now();
        let frame;

        function animate(time) {
            const progress = Math.min((time - startTime) / duration, 1);

            const eased = progress < 0.5
                ? 4 * Math.pow(progress, 3)
                : 1 - Math.pow(-2 * progress + 2, 3) / 2;

            current.current = start + (end - start) * eased;
            setNumber(current.current);

            if (progress < 1) {
                frame = requestAnimationFrame(animate);
            }
        }

        frame = requestAnimationFrame(animate);

        return () => cancelAnimationFrame(frame);
    }, [value, duration]);

    return <span className="tabular-nums">{number.toFixed(2)}</span>;
}