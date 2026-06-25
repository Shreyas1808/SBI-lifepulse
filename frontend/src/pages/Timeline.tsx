import React, { useEffect, useState } from 'react';
import { useUser } from '../context/UserContext';
import { getTimelineEvents } from '../services/timelineService';
import type { TimelineEvent } from '../types';
import { FiClock, FiCpu, FiStar, FiFilter, FiAlertCircle } from 'react-icons/fi';

const Timeline: React.FC = () => {
  const { currentUser } = useUser();
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterAgent, setFilterAgent] = useState<string>('all');

  useEffect(() => {
    const fetchEvents = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getTimelineEvents(currentUser.id);
        setEvents(data);
      } catch (e) {
        console.error(e);
        setError('Failed to load timeline events. Make sure database is seeded.');
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, [currentUser.id]);

  const filteredEvents = events.filter(e => {
    if (filterAgent === 'all') return true;
    return e.agent_source.toLowerCase().includes(filterAgent.toLowerCase());
  });

  const getAgentColor = (agent: string) => {
    const a = agent.toLowerCase();
    if (a.includes('life')) return 'bg-purple-50 text-purple-700 border-purple-100';
    if (a.includes('budget')) return 'bg-emerald-50 text-emerald-700 border-emerald-100';
    if (a.includes('invest')) return 'bg-blue-50 text-blue-700 border-blue-100';
    if (a.includes('insur')) return 'bg-amber-50 text-amber-700 border-amber-100';
    return 'bg-gray-50 text-gray-700 border-gray-100';
  };

  const getPriorityColor = (priority: string) => {
    const p = priority.toLowerCase();
    if (p === 'high') return 'bg-red-500/10 text-red-600 border-red-200';
    if (p === 'medium') return 'bg-amber-500/10 text-amber-600 border-amber-200';
    return 'bg-slate-100 text-slate-600 border-slate-200';
  };

  return (
    <div className="flex flex-col gap-6 max-w-6xl mx-auto px-4 py-2">
      {/* Title Block */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-secondary tracking-tight m-0">AI Timeline</h1>
          <p className="text-sm font-medium text-gray-500 mt-1">
            Chronology of observed milestones and proactively generated recommendations
          </p>
        </div>

        {/* Filter Controls */}
        <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-gray-100 shadow-sm">
          <FiFilter className="text-gray-400 w-4 h-4" />
          <span className="text-xs font-bold text-gray-500 mr-2">Filter Agent:</span>
          <select
            value={filterAgent}
            onChange={(e) => setFilterAgent(e.target.value)}
            className="text-xs font-semibold text-gray-700 bg-transparent border-none focus:outline-none cursor-pointer"
          >
            <option value="all">All Agents</option>
            <option value="life">Life Event Agent</option>
            <option value="budget">Budget Agent</option>
            <option value="investment">Investment Agent</option>
            <option value="insurance">Insurance Agent</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
          <FiAlertCircle className="h-5 w-5 shrink-0 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl bg-white p-12 shadow-premium flex flex-col gap-4 items-center justify-center border border-gray-100">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-primary" />
          <span className="text-xs font-bold text-gray-400">Reconstructing financial timeline...</span>
        </div>
      ) : (
        <div className="relative rounded-2xl border border-gray-100 bg-white p-6 md:p-10 shadow-premium">
          {/* Vertical line running down the timeline */}
          <div className="absolute left-8 md:left-16 top-12 bottom-12 w-[2px] bg-gray-100" />

          <div className="flex flex-col gap-8">
            {filteredEvents.map((evt, idx) => {
              const eventDate = new Date(evt.timestamp);
              return (
                <div key={evt._id || idx} className="relative flex pl-12 md:pl-24 transition-premium hover:translate-x-1 duration-300">
                  {/* Outer Timeline node */}
                  <div className="absolute left-5 md:left-[53px] flex h-8 w-8 items-center justify-center rounded-full bg-white border-2 border-gray-200 shadow-sm z-10">
                    <FiClock className="h-3.5 w-3.5 text-primary" />
                  </div>

                  {/* Card Container */}
                  <div className="flex-1 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm hover:shadow-md transition-all duration-300">
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                      {/* Event Details */}
                      <div className="flex flex-col gap-2">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h3 className="text-lg font-bold text-secondary leading-tight m-0">
                            {evt.event_name}
                          </h3>

                          {/* Agent Source Tag */}
                          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${getAgentColor(evt.agent_source)}`}>
                            <FiCpu className="w-2.5 h-2.5" />
                            {evt.agent_source}
                          </span>

                          {/* Priority Tag */}
                          <span className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${getPriorityColor(evt.priority)}`}>
                            {evt.priority}
                          </span>
                        </div>

                        {/* Recommendation details */}
                        <p className="text-sm font-semibold text-gray-700 bg-gray-50/50 rounded-xl p-3 border border-gray-100/50 leading-relaxed mt-2">
                          <span className="block text-[10px] uppercase text-gray-400 tracking-wider font-bold mb-1">
                            AI Recommendation
                          </span>
                          {evt.recommendation}
                        </p>
                      </div>

                      {/* Diagnostic score & Timestamp */}
                      <div className="flex flex-row md:flex-col items-center md:items-end justify-between shrink-0 gap-3 border-t md:border-t-0 border-gray-50 pt-3 md:pt-0">
                        <div className="text-right">
                          <span className="text-[11px] font-extrabold uppercase text-gray-400 block tracking-wider">
                            Observed Date
                          </span>
                          <span className="text-xs font-bold text-secondary">
                            {eventDate.toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric'
                            })}
                          </span>
                        </div>

                        {evt.confidence_score !== undefined && (
                          <div className="flex items-center gap-1.5 bg-yellow-500/10 text-yellow-700 border border-yellow-100 rounded-lg px-2 py-1">
                            <FiStar className="w-3.5 h-3.5 fill-yellow-500 text-yellow-500" />
                            <span className="text-xs font-extrabold">
                              {Math.round(evt.confidence_score * 100)}% Match
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            {filteredEvents.length === 0 && (
              <div className="py-12 text-center text-gray-400 text-sm font-bold">
                No timeline events detected matching the criteria.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Timeline;
