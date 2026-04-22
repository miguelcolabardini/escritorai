import React from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Bell, AlertTriangle, CheckCircle, Clock } from 'lucide-react';

const urgencyConfig = {
  green: { icon: CheckCircle, color: 'bg-emerald-100 text-emerald-700 border-emerald-200', label: 'OK' },
  yellow: { icon: Clock, color: 'bg-amber-100 text-amber-700 border-amber-200', label: 'Atenção' },
  red: { icon: AlertTriangle, color: 'bg-red-100 text-red-700 border-red-200', label: 'Atrasado' },
};

export default function AlertsList({ alerts }) {
  if (!alerts || alerts.length === 0) {
    return (
      <Card className="p-6">
        <div className="flex items-center gap-2 mb-3">
          <Bell className="w-5 h-5 text-primary" />
          <h3 className="font-semibold">Alertas e lembretes</h3>
        </div>
        <p className="text-sm text-muted-foreground">Nenhum alerta no momento. Tudo em dia! ✅</p>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <div className="flex items-center gap-2 mb-4">
        <Bell className="w-5 h-5 text-primary" />
        <h3 className="font-semibold">Alertas e lembretes</h3>
      </div>
      <div className="space-y-3">
        {alerts.slice(0, 5).map((alert) => {
          const config = urgencyConfig[alert.urgency] || urgencyConfig.green;
          const Icon = config.icon;
          return (
            <div key={alert.id} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
              <Icon className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">{alert.message}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{alert.type}</p>
              </div>
              <Badge variant="outline" className={`text-xs ${config.color}`}>{config.label}</Badge>
            </div>
          );
        })}
      </div>
    </Card>
  );
}