import { Heart, Power } from 'lucide-react';

import { Icon } from '@/react/components/Icon';

interface Props {
  stats: {
    running: number;
    healthy: number;
    stopped: number;
    unhealthy: number;
  };
}

export function ContainerStatus({ stats }: Props) {
  return (
    // phones: one column at the right of the total (the card spans the whole row)
    <div className="pull-right max-md:!float-none max-md:flex max-md:flex-col">
      <div className="max-md:contents">
        <div className="vertical-center space-right pr-5 max-md:!pr-0">
          <Icon icon={Power} mode="success" size="sm" />
          {stats.running} running
        </div>
        <div className="vertical-center space-right">
          <Icon icon={Power} mode="danger" size="sm" />
          {stats.stopped} stopped
        </div>
      </div>
      <div className="max-md:contents">
        <div className="vertical-center space-right pr-5 max-md:!pr-0">
          <Icon icon={Heart} mode="success" size="sm" />
          {stats.healthy} healthy
        </div>
        <div className="vertical-center space-right">
          <Icon icon={Heart} mode="danger" size="sm" />
          {stats.unhealthy} unhealthy
        </div>
      </div>
    </div>
  );
}
