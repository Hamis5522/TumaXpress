
import React from 'react';
import { ShipmentStatus } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

interface StatusTimelineProps {
  currentStatus: ShipmentStatus;
}

const statusOrder: ShipmentStatus[] = [
  ShipmentStatus.AWAITING_DROPOFF,
  ShipmentStatus.PROCESSING,
  ShipmentStatus.IN_TRANSIT,
  ShipmentStatus.READY_FOR_PICKUP,
  ShipmentStatus.DELIVERED,
];

const StatusTimeline: React.FC<StatusTimelineProps> = ({ currentStatus }) => {
  const { t } = useLanguage();
  
  const currentIndex = statusOrder.indexOf(currentStatus);
  const isCanceled = currentStatus === ShipmentStatus.CANCELED;
  const isLost = currentStatus === ShipmentStatus.LOST;
  const isDisputed = currentStatus === ShipmentStatus.DISPUTE_RAISED || currentStatus === ShipmentStatus.DISPUTE_RESOLVED;

  // Render separate error state if needed
  if (isCanceled || isLost || isDisputed) {
      let message = "";
      let colorClass = "";
      if (isCanceled) { message = "Shipment Canceled"; colorClass = "bg-slate-200 text-slate-600"; }
      if (isLost) { message = "Shipment Lost"; colorClass = "bg-error text-white"; }
      if (isDisputed) { message = "Dispute Active"; colorClass = "bg-warning text-white"; }

      return (
          <div className={`p-4 rounded-lg text-center font-bold ${colorClass}`}>
              {message}
          </div>
      );
  }

  return (
    <div className="relative">
      <h3 className="font-bold text-slate-700 mb-4">{t('statusTimeline.title')}</h3>
      <div className="space-y-6">
        {statusOrder.map((status, index) => {
          const isCompleted = index <= currentIndex;
          const isCurrent = index === currentIndex;

          return (
            <div key={status} className="flex items-start">
              <div className="flex flex-col items-center mr-4">
                <div 
                    className={`w-4 h-4 rounded-full border-2 flex items-center justify-center z-10 
                    ${isCompleted ? 'bg-primary border-primary' : 'bg-white border-slate-300'}`}
                >
                    {isCompleted && (
                        <div className="w-2 h-2 bg-white rounded-full"></div>
                    )}
                </div>
                {index < statusOrder.length - 1 && (
                  <div className={`w-0.5 h-10 ${index < currentIndex ? 'bg-primary' : 'bg-slate-200'}`}></div>
                )}
              </div>
              <div className={`${isCompleted ? 'text-slate-800' : 'text-slate-400'}`}>
                <p className={`text-sm ${isCurrent ? 'font-bold text-primary' : 'font-medium'}`}>
                  {status}
                </p>
                {isCurrent && <p className="text-xs text-slate-500 mt-1">Current Stage</p>}
                {index < currentIndex && <p className="text-xs text-green-600 mt-1">{t('statusTimeline.completed')}</p>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default StatusTimeline;
