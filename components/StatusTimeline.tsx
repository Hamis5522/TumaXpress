import React from 'react';
import { ShipmentStatus } from '../types';

interface StatusTimelineProps {
  currentStatus: ShipmentStatus;
}

const statusOrder: ShipmentStatus[] = [
  ShipmentStatus.AWAITING_DROPOFF,
  ShipmentStatus.ACCEPTED_BY_DRIVER,
  ShipmentStatus.IN_TRANSIT,
  ShipmentStatus.READY_FOR_PICKUP,
  ShipmentStatus.DELIVERED,
];

const StatusTimeline: React.FC<StatusTimelineProps> = ({ currentStatus }) => {
  const currentIndex = statusOrder.indexOf(currentStatus);

  return (
    <div>
      <h3 className="text-lg font-bold text-slate-700 mb-6">Shipment Journey</h3>
      <div className="relative pl-4">
        {statusOrder.map((status, index) => {
          const isCompleted = index < currentIndex;
          const isActive = index === currentIndex;

          const dotClasses = `w-4 h-4 rounded-full z-10 transition-all duration-500 ${
            isCompleted ? 'bg-primary' : isActive ? 'bg-primary ring-4 ring-primary/30' : 'bg-orange-200'
          }`;
          
          const textClasses = `text-base transition-colors duration-500 ${
            isCompleted ? 'text-slate-800 font-medium' : isActive ? 'text-primary font-bold' : 'text-slate-500'
          }`;

          return (
            <div key={status} className="flex items-start">
              <div className="flex flex-col items-center mr-6">
                <div className={dotClasses}></div>
                {index < statusOrder.length - 1 && (
                  <div className="w-1 h-20 bg-orange-200 relative">
                    <div 
                      className="absolute top-0 left-0 w-full bg-primary transition-height duration-700 ease-in-out" 
                      style={{ height: isCompleted ? '100%' : '0%' }}
                    ></div>
                  </div>
                )}
              </div>
              <div className="pt-0 -mt-1 pb-20">
                <p className={textClasses}>{status}</p>
                {isCompleted && <p className="text-xs text-slate-400 mt-1 animate-fade-in-fast">Completed</p>}
              </div>
            </div>
          );
        })}
      </div>
       <style>{`
          .transition-height {
              transition-property: height;
          }
          @keyframes fade-in-fast {
            from { opacity: 0; }
            to { opacity: 1; }
          }
          .animate-fade-in-fast {
              animation: fade-in-fast 0.5s ease-out forwards;
          }
      `}</style>
    </div>
  );
};

export default StatusTimeline;