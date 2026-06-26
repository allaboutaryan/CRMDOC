import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Search,
  FileText,
  UserCheck,
  Stethoscope,
  Plus,
  Calendar,
  Activity,
  Filter,
  Trash2
} from 'lucide-react';

export default function AdminActivity() {
  const { activityLog } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');

  const getActivityStyles = (type) => {
    switch (type) {
      case 'report':
        return {
          icon: <FileText className="w-4 h-4 text-purple-600" />,
          bg: 'bg-purple-50 border-purple-200'
        };
      case 'approval':
        return {
          icon: <UserCheck className="w-4 h-4 text-green-600" />,
          bg: 'bg-green-50 border-green-200'
        };
      case 'doctor':
        return {
          icon: <Stethoscope className="w-4 h-4 text-blue-600" />,
          bg: 'bg-blue-50 border-blue-200'
        };
      case 'enrollment':
        return {
          icon: <Plus className="w-4 h-4 text-amber-600" />,
          bg: 'bg-amber-50 border-amber-200'
        };
      case 'session':
        return {
          icon: <Calendar className="w-4 h-4 text-teal" />,
          bg: 'bg-teal-light border-teal/20'
        };
      default:
        return {
          icon: <Activity className="w-4 h-4 text-gray-600" />,
          bg: 'bg-gray-50 border-gray-200'
        };
    }
  };

  const filteredLogs = activityLog.filter(log => {
    const matchesSearch = 
      log.actor.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.target.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (log.detail && log.detail.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesType = typeFilter === 'all' || log.type === typeFilter;

    return matchesSearch && matchesType;
  });

  const formatDateTime = (isoString) => {
    const date = new Date(isoString);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-navy">Activity Log</h1>
        <p className="text-xs text-textmuted">Chronological audit timeline of all campus actions and doctor edits.</p>
      </div>

      {/* Filter bar */}
      <div className="bg-white rounded-lg border border-borderdefault p-4 shadow-sm flex flex-wrap gap-4 items-center justify-between">
        <div className="flex flex-wrap gap-3 items-center flex-1 max-w-xl">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px]">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              placeholder="Search logs by actor, action, target..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 border border-borderdefault rounded focus:outline-none focus:border-teal text-xs bg-white text-textdark"
            />
          </div>
          {/* Type Filter */}
          <div className="w-44">
            <select
              value={typeFilter}
              onChange={e => setTypeFilter(e.target.value)}
              className="w-full px-3 py-1.5 border border-borderdefault rounded focus:outline-none focus:border-teal text-xs bg-white text-textdark capitalize"
            >
              <option value="all">All Activities</option>
              <option value="report">Reports</option>
              <option value="approval">Approvals</option>
              <option value="doctor">Doctors</option>
              <option value="enrollment">Enrollments</option>
              <option value="session">Sessions</option>
            </select>
          </div>
        </div>

        <div className="text-xs text-textmuted font-semibold">
          Showing {filteredLogs.length} logs
        </div>
      </div>

      {/* Audit Timeline */}
      <div className="bg-white rounded-lg border border-borderdefault shadow-sm p-6">
        <div className="relative border-l border-borderstrong ml-3 pl-6 space-y-6">
          {filteredLogs.map(log => {
            const styles = getActivityStyles(log.type);
            return (
              <div key={log.id} className="relative group">
                {/* Bullet dot */}
                <div 
                  className={`absolute -left-[35px] top-1.5 w-6.5 h-6.5 rounded-full border flex items-center justify-center bg-white shadow-sm z-10 transition-all duration-200 group-hover:scale-110 ${styles.bg}`}
                >
                  {styles.icon}
                </div>

                {/* Log content */}
                <div className="space-y-1">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="font-bold text-navy text-sm">{log.actor}</span>
                    <span className="text-xs text-textmuted">{log.action}</span>
                    <span className="font-bold text-textdark text-sm">{log.target}</span>
                  </div>
                  {log.detail && (
                    <p className="text-xs text-textmuted bg-pagebg/30 p-2 rounded border border-borderdefault/40 inline-block">
                      {log.detail}
                    </p>
                  )}
                  <div className="text-[10px] text-textmuted font-semibold tracking-wide uppercase pt-1">
                    {formatDateTime(log.time)}
                  </div>
                </div>
              </div>
            );
          })}
          {filteredLogs.length === 0 && (
            <div className="text-center py-12 text-xs text-textmuted italic -ml-6">
              No activity logs matched your criteria.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
