import { Component } from 'react';
import { LottieLight } from 'lottie-react';
import { useReducedMotion } from 'framer-motion';

class LottieGuard extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) return this.props.fallback;
    return this.props.children;
  }
}

const PULSE_LOTTIE_DATA = {
  v: '5.7.4',
  fr: 30,
  ip: 0,
  op: 60,
  w: 64,
  h: 64,
  nm: 'FitnessPulse2D',
  ddd: 0,
  assets: [],
  layers: [
    {
      ddd: 0,
      ind: 1,
      ty: 4,
      nm: 'OuterRing',
      sr: 1,
      ks: {
        o: {
          a: 1,
          k: [
            { t: 0, s: [65], e: [0] },
            { t: 59, s: [0] },
          ],
        },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [32, 32, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: {
          a: 1,
          k: [
            { t: 0, s: [45, 45, 100], e: [100, 100, 100] },
            { t: 59, s: [100, 100, 100] },
          ],
        },
      },
      shapes: [
        {
          ty: 'el',
          p: { a: 0, k: [0, 0] },
          s: { a: 0, k: [52, 52] },
        },
        {
          ty: 'st',
          c: { a: 0, k: [0.941, 0.267, 0.22, 1] },
          o: { a: 0, k: 100 },
          w: { a: 0, k: 3 },
        },
      ],
      ip: 0,
      op: 60,
      st: 0,
    },
    {
      ddd: 0,
      ind: 2,
      ty: 4,
      nm: 'CenterDot',
      sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [32, 32, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: {
          a: 1,
          k: [
            { t: 0, s: [90, 90, 100], e: [112, 112, 100] },
            { t: 30, s: [112, 112, 100], e: [90, 90, 100] },
            { t: 59, s: [90, 90, 100] },
          ],
        },
      },
      shapes: [
        {
          ty: 'el',
          p: { a: 0, k: [0, 0] },
          s: { a: 0, k: [18, 18] },
        },
        {
          ty: 'fl',
          c: { a: 0, k: [1, 0.439, 0.263, 1] },
          o: { a: 0, k: 100 },
        },
      ],
      ip: 0,
      op: 60,
      st: 0,
    },
  ],
};

export default function LottiePulseBadge({ className = 'h-7 w-7' }) {
  const reduced = useReducedMotion();

  const staticFallback = (
    <span
      className={`inline-block rounded-full bg-[#F04438]/20 p-1.5 ${className}`}
      aria-hidden="true"
    >
      <span className="block h-full w-full rounded-full bg-[#F04438]" />
    </span>
  );

  if (reduced) {
    return staticFallback;
  }

  return (
    <div className={`overflow-hidden rounded-full shrink-0 ${className}`} aria-hidden="true">
      <LottieGuard fallback={staticFallback}>
        <LottieLight src={PULSE_LOTTIE_DATA} className="h-full w-full block" loop autoplay />
      </LottieGuard>
    </div>
  );
}
