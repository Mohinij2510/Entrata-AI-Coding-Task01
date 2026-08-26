import { AlertCircle, SearchX, WifiOff, Clock3 } from 'lucide-react';

const stateConfig = {
  empty: {
    icon: SearchX,
    iconColor: 'text-primary',
    bgColor: 'bg-primary-container/10',
    role: 'status'
  },
  network: {
    icon: WifiOff,
    iconColor: 'text-error',
    bgColor: 'bg-error/10',
    role: 'alert'
  },
  error: {
    icon: AlertCircle,
    iconColor: 'text-error',
    bgColor: 'bg-error/10',
    role: 'alert'
  },
  rate_limit: {
    icon: Clock3,
    iconColor: 'text-secondary',
    bgColor: 'bg-secondary/10',
    role: 'alert'
  }
};

export default function StateMessage({
  type = 'empty',
  title,
  message,
  actionLabel,
  onAction
}) {
  const config = stateConfig[type] || stateConfig.error;
  const Icon = config.icon;

  return (
    <section
      role={config.role}
      className="glass-card flex min-h-[300px] flex-col items-center justify-center rounded-2xl p-8 text-center"
    >
      <div className={`mb-4 rounded-full p-4.5 ${config.bgColor} ${config.iconColor}`}>
        <Icon className="h-9 w-9" aria-hidden="true" />
      </div>
      <h3 className="text-xl font-bold text-on-surface">{title}</h3>
      <p className="mt-2.5 max-w-md text-sm leading-relaxed text-on-surface-variant md:text-base">
        {message}
      </p>
      {actionLabel && (
        <button
          type="button"
          onClick={onAction}
          className="mt-6 rounded-full border border-outline-variant bg-surface-container-high px-6 py-2.5 text-sm font-semibold text-on-surface shadow-md transition hover:bg-primary hover:text-on-primary hover:border-primary focus:outline-none focus:ring-2 focus:ring-primary"
        >
          {actionLabel}
        </button>
      )}
    </section>
  );
}

