import React from 'react';
import type { TimelineEvent } from '../../types';

interface TimelineViewProps {
    events: TimelineEvent[];
}

const TimelineItem: React.FC<{ event: TimelineEvent, side: 'left' | 'right' }> = ({ event, side }) => {
    const isLeft = side === 'left';
    return (
        <div className="mb-8 flex justify-between flex-row-reverse items-center w-full">
            {isLeft && <div className="order-1 w-5/12"></div>}
            
            <div className="z-20 flex items-center order-1 bg-blue-600 shadow-xl w-8 h-8 rounded-full">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mx-auto text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
            </div>

            <div className={`order-1 bg-white rounded-lg shadow-xl w-5/12 px-6 py-4 ${isLeft ? 'text-right' : 'text-left'}`}>
                <p className="mb-2 text-sm font-bold text-blue-700">{event.date}</p>
                <p className="text-sm leading-snug tracking-wide text-slate-700">{event.description}</p>
                <p className="text-xs text-slate-400 mt-2">Fuente: {event.source}</p>
            </div>
            
            {!isLeft && <div className="order-1 w-5/12"></div>}
        </div>
    );
};

const TimelineView: React.FC<TimelineViewProps> = ({ events }) => {
    if (!events || events.length === 0) {
        return <div className="text-center p-8 text-slate-500">No se encontraron eventos cronológicos en los documentos.</div>;
    }

    return (
        <div className="relative wrap p-10">
            <div className="border-2-2 absolute border-opacity-20 border-slate-700 h-full border" style={{ left: '50%' }}></div>
            {events.map((event, index) => (
                <TimelineItem key={event.id} event={event} side={index % 2 === 0 ? 'right' : 'left'} />
            ))}
        </div>
    );
};

export default TimelineView;