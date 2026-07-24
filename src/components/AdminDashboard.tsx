import React, { useState } from "react";
import { Server, Activity, Users, ShieldAlert, Cpu, HardDrive, RefreshCw, Trash2, Search, ArrowLeft, Edit3, Check, X, Shield, UserX } from "lucide-react";
import { ServerMetrics, AuditLog, User, Report } from "../types";

interface AdminDashboardProps {
  metrics: ServerMetrics | null;
  logs: AuditLog[];
  users: User[];
  reports: Report[];
  onBack: () => void;
  onRefresh: () => void;
  onBlockUser: (userId: string) => void;
  onEditUser: (userId: string, updatedFields: any) => void;
  onReportAction: (reportId: string, action: string) => void;
}

export default function AdminDashboard({
  metrics,
  logs,
  users,
  reports,
  onBack,
  onRefresh,
  onBlockUser,
  onEditUser,
  onReportAction,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<"system" | "users" | "reports" | "logs">("system");
  const [searchQuery, setSearchQuery] = useState("");
  const [logFilter, setLogFilter] = useState<string>("all");

  // User Edit Modal State
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editBio, setEditBio] = useState("");
  const [editRole, setEditRole] = useState<"admin" | "user">("user");

  const filteredLogs = logs.filter((log) => {
    const matchesCategory = logFilter === "all" || log.category === logFilter;
    const matchesSearch = log.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (log.userId && log.userId.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const filteredUsers = users.filter((u) => {
    return u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
           u.email.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const filteredReports = reports.filter((rep) => {
    return rep.reason.toLowerCase().includes(searchQuery.toLowerCase()) ||
           rep.senderName.toLowerCase().includes(searchQuery.toLowerCase()) ||
           rep.reporterName.toLowerCase().includes(searchQuery.toLowerCase());
  });

  // Calculate coordinates for Latency SVG Area graph
  const getSvgCoordinates = (history: { latency: number }[]) => {
    if (!history || history.length === 0) return "";
    const maxVal = Math.max(...history.map(h => h.latency), 60);
    const width = 500;
    const height = 120;
    const padding = 10;
    
    return history.map((item, index) => {
      const x = (index / (history.length - 1)) * (width - padding * 2) + padding;
      const y = height - ((item.latency / maxVal) * (height - padding * 2)) - padding;
      return `${x},${y}`;
    }).join(" ");
  };

  const startEditUser = (u: User) => {
    setEditingUser(u);
    setEditName(u.name || "");
    setEditPhone(u.phone || "");
    setEditEmail(u.email || "");
    setEditBio(u.bio || "");
    setEditRole(u.role || "user");
  };

  const handleSaveEditUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    onEditUser(editingUser.id, {
      name: editName,
      phone: editPhone,
      email: editEmail,
      bio: editBio,
      role: editRole,
    });
    setEditingUser(null);
  };

  return (
    <div id="admin-dashboard-container" className="flex flex-col h-full bg-slate-50 text-slate-800 relative w-full">
      
      {/* Upper bar with Back buttons and indicators */}
      <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 bg-white shadow-sm">
        <div className="flex items-center gap-3">
          <button
            id="admin-back-btn"
            onClick={onBack}
            className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500 transition"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Server className="w-5 h-5 text-emerald-600 animate-pulse" /> AYQENIX System Control Center
            </h2>
            <p className="text-xs text-slate-400 font-semibold">Real-time system health, moderation reports & user directory controls</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            id="admin-refresh-btn"
            onClick={onRefresh}
            className="p-2 bg-emerald-600 text-white hover:bg-emerald-700 rounded-lg flex items-center gap-1.5 text-xs font-bold transition shadow-sm"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh Metrics
          </button>
        </div>
      </div>

      {/* Top Cards Grid */}
      <div className="p-6 grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 border border-slate-200/80 flex items-center gap-4 shadow-sm">
          <div className="p-3 bg-slate-50 text-slate-700 rounded-lg">
            <Cpu className="w-6 h-6 text-slate-700" />
          </div>
          <div>
            <span className="text-slate-400 text-xs font-bold uppercase tracking-wider block">CPU Load</span>
            <span className="text-xl font-extrabold text-slate-900">{metrics?.cpuUsage || 24}%</span>
            <span className="text-[10px] text-slate-500 block font-semibold">4 Virtual Cores active</span>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200/80 flex items-center gap-4 shadow-sm">
          <div className="p-3 bg-slate-50 text-slate-700 rounded-lg">
            <HardDrive className="w-6 h-6 text-slate-700" />
          </div>
          <div>
            <span className="text-slate-400 text-xs font-bold uppercase tracking-wider block">Memory Limit</span>
            <span className="text-xl font-extrabold text-slate-900">{metrics?.memoryUsageMB || 76}MB</span>
            <span className="text-[10px] text-slate-500 block font-semibold">Of 512MB limit allocated</span>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200/80 flex items-center gap-4 shadow-sm">
          <div className="p-3 bg-slate-50 text-emerald-600 rounded-lg">
            <Activity className="w-6 h-6 text-emerald-500" />
          </div>
          <div>
            <span className="text-slate-400 text-xs font-bold uppercase tracking-wider block">API Latency</span>
            <span className="text-xl font-extrabold text-slate-900">{metrics?.apiLatencyMs || 42} ms</span>
            <span className="text-[10px] text-slate-500 block font-semibold">Sub-millisecond peak</span>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200/80 flex items-center gap-4 shadow-sm">
          <div className="p-3 bg-slate-50 text-indigo-600 rounded-lg">
            <Users className="w-6 h-6 text-indigo-500" />
          </div>
          <div>
            <span className="text-slate-400 text-xs font-bold uppercase tracking-wider block">Active Users</span>
            <span className="text-xl font-extrabold text-slate-900">{users.length} Registered</span>
            <span className="text-[10px] text-emerald-600 font-bold block">
              {users.filter((u) => u.status === "online").length} currently online
            </span>
          </div>
        </div>
      </div>

      {/* Tabs Menu Navigation */}
      <div className="px-6 flex border-b border-slate-200 gap-6 bg-white shadow-sm">
        {[
          { id: "system", label: "System Telemetry" },
          { id: "users", label: "User Management" },
          { id: "reports", label: `Abuse Reports (${reports.filter(r => r.status === 'pending').length})` },
          { id: "logs", label: "Audit & Moderation Logs" },
        ].map((tab) => (
          <button
            key={tab.id}
            id={`admin-tab-${tab.id}`}
            onClick={() => {
              setActiveTab(tab.id as any);
              setSearchQuery("");
            }}
            className={`py-3 text-sm font-bold transition border-b-2 ${
              activeTab === tab.id
                ? "border-emerald-500 text-slate-900"
                : "border-transparent text-slate-400 hover:text-slate-900"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Contents */}
      <div className="flex-1 p-6 overflow-y-auto">
        {activeTab === "system" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* SVG Latency telemetry graph card */}
            <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="font-extrabold text-slate-900 mb-1">Latency Trend Profile (Opus/API)</h3>
                <p className="text-xs text-slate-400 font-semibold mb-4">Averages compiled hourly based on client requests</p>
              </div>

              {metrics?.serverLoadHistory ? (
                <div className="relative">
                  <svg viewBox="0 0 500 120" className="w-full h-32 overflow-visible">
                    {/* Horizontal grid lines */}
                    <line x1="10" y1="10" x2="490" y2="10" stroke="#f1f5f9" strokeWidth="1" />
                    <line x1="10" y1="60" x2="490" y2="60" stroke="#f1f5f9" strokeWidth="1" />
                    <line x1="10" y1="110" x2="490" y2="110" stroke="#e2e8f0" strokeWidth="1" />
                    
                    {/* SVG Area polygon */}
                    <polygon
                      points={`10,110 ${getSvgCoordinates(metrics.serverLoadHistory)} 490,110`}
                      fill="url(#emeraldGrad)"
                      opacity="0.10"
                    />
                    
                    {/* SVG Line path */}
                    <polyline
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="2"
                      points={getSvgCoordinates(metrics.serverLoadHistory)}
                    />
                    
                    {/* Gradients */}
                    <defs>
                      <linearGradient id="emeraldGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#10b981" />
                        <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="flex justify-between text-[10px] text-slate-400 mt-2 font-mono">
                    {metrics.serverLoadHistory.map((h, i) => (
                      <span key={i}>{h.time}</span>
                    ))}
                  </div>
                </div>
              ) : null}

              <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between text-xs text-slate-500 font-semibold">
                <span>Peak Load Latency: 50ms</span>
                <span>Off-Peak Latency: 39ms</span>
              </div>
            </div>

            {/* Platform Resource statistics overview */}
            <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-4">
              <h3 className="font-extrabold text-slate-900">Resource Statistics</h3>
              
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs text-slate-600 mb-1 font-bold">
                    <span>Message Dispatch Load (Total: {metrics?.messageDispatched})</span>
                    <span>94.8% Delivery Rate</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 w-[94.8%]" />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs text-slate-600 mb-1 font-bold">
                    <span>Server Thread Memory Saturation</span>
                    <span>15.2% Usage</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-slate-900 w-[15.2%]" />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs text-slate-600 mb-1 font-bold">
                    <span>Gemini AI RAG Groundings Incurred</span>
                    <span>{metrics?.aiQueriesIncurred} Queries Dispatched</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-indigo-500 w-[42%]" />
                  </div>
                </div>
              </div>

              <div className="p-4 bg-slate-900 rounded-lg text-slate-200 text-xs space-y-1.5 border border-slate-900 shadow-sm">
                <p className="font-bold flex items-center gap-1.5 text-emerald-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block animate-pulse" /> Nodes status: GREEN
                </p>
                <p className="leading-relaxed text-slate-300 font-medium">All in-memory database connections are robust, encrypted handshakes validated, and simulated agents online.</p>
              </div>
            </div>
          </div>
        ) : null}

        {activeTab === "users" ? (
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden animate-fade-in">
            {/* Search filter bar */}
            <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  id="admin-user-search"
                  type="text"
                  placeholder="Search registered enterprise users..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-white text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-slate-400 transition"
                />
              </div>
            </div>

            {/* Users table */}
            <div className="overflow-x-auto font-sans">
              <table className="w-full text-left text-sm text-slate-500">
                <thead className="text-xs text-slate-700 uppercase bg-slate-50 border-b border-slate-200 font-bold">
                  <tr>
                    <th className="px-6 py-3">Participant Name</th>
                    <th className="px-6 py-3">Phone Line</th>
                    <th className="px-6 py-3">Authority (Role)</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3">Handset Bio</th>
                    <th className="px-6 py-3 text-right">Moderation Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50/50 transition">
                      <td className="px-6 py-4 font-semibold text-slate-900">
                        <div className="flex items-center gap-2">
                          <span className={`w-2.5 h-2.5 rounded-full ${u.status === "online" ? "bg-emerald-500" : "bg-slate-300"}`} />
                          {u.name} {u.id === "user-me" ? "(You)" : ""}
                        </div>
                      </td>
                      <td className="px-6 py-4 font-mono text-xs">{u.phone}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider ${
                          u.role === "admin" ? "bg-purple-100 text-purple-700 border border-purple-200" : "bg-slate-100 text-slate-600 border border-slate-200"
                        }`}>
                          {u.role || "user"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          u.isBlocked ? "bg-rose-100 text-rose-700" : "bg-emerald-100 text-emerald-700"
                        }`}>
                          {u.isBlocked ? "Blocked" : "Active"}
                        </span>
                      </td>
                      <td className="px-6 py-4 truncate max-w-xs text-slate-400 font-medium">{u.bio}</td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end items-center gap-2">
                          <button
                            id={`edit-user-btn-${u.id}`}
                            onClick={() => startEditUser(u)}
                            className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition"
                            title="Edit User profile & role"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>

                          {u.id !== "user-me" ? (
                            <button
                              id={`block-toggle-${u.id}`}
                              onClick={() => onBlockUser(u.id)}
                              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${
                                u.isBlocked ? "bg-slate-900 text-white hover:bg-slate-800" : "bg-rose-50 text-rose-600 hover:bg-rose-100"
                              }`}
                            >
                              {u.isBlocked ? "Reinstate User" : "Deactivate Line"}
                            </button>
                          ) : (
                            <span className="text-xs text-slate-400 italic font-semibold mr-2">Self account</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}

        {activeTab === "reports" ? (
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden animate-fade-in flex flex-col">
            {/* Search filter bar */}
            <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  id="admin-reports-search"
                  type="text"
                  placeholder="Search spam/abuse reports content..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-white text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-slate-400 transition"
                />
              </div>
            </div>

            {/* Reports List Block */}
            <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto">
              {filteredReports.length === 0 ? (
                <div className="p-12 text-center text-slate-400 italic text-xs font-semibold">
                  No active abuse or spam report queues in corporate buffers.
                </div>
              ) : (
                filteredReports.map((rep) => (
                  <div key={rep.id} id={`report-card-${rep.id}`} className="p-5 hover:bg-slate-50/50 transition flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-mono font-bold text-slate-400">ID: {rep.id}</span>
                        <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wider ${
                          rep.status === "pending" ? "bg-amber-100 text-amber-800" :
                          rep.status === "dismissed" ? "bg-slate-100 text-slate-500" : "bg-emerald-100 text-emerald-800"
                        }`}>
                          {rep.status}
                        </span>
                        <span className="text-[10px] font-semibold text-rose-500 bg-rose-50 border border-rose-100 px-2 py-0.5 rounded-md flex items-center gap-1">
                          <ShieldAlert className="w-3 h-3" /> Violation: {rep.reason}
                        </span>
                      </div>

                      <div className="text-xs font-semibold text-slate-800">
                        <span className="text-slate-500">Reporter:</span> <span className="font-bold text-slate-900">{rep.reporterName}</span>
                        <span className="mx-2 text-slate-300">|</span>
                        <span className="text-slate-500">Defendant:</span> <span className="font-bold text-slate-950">{rep.senderName}</span>
                      </div>

                      {/* Flagged Message text quote bubble */}
                      <div className="p-3 bg-slate-50 border-l-4 border-rose-500 rounded-r-xl max-w-2xl text-xs text-slate-700 italic font-medium leading-relaxed">
                        "{rep.messageText}"
                      </div>

                      <div className="text-[10px] text-slate-400 font-mono">
                        Flagged on {new Date(rep.timestamp).toLocaleString()}
                      </div>
                    </div>

                    {/* Report action handlers */}
                    {rep.status === "pending" && (
                      <div className="flex flex-row md:flex-col lg:flex-row gap-2 self-start md:self-center flex-shrink-0">
                        <button
                          id={`dismiss-rep-btn-${rep.id}`}
                          onClick={() => onReportAction(rep.id, "dismiss")}
                          className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg transition flex items-center gap-1 cursor-pointer"
                          title="Dismiss abuse report"
                        >
                          <X className="w-3.5 h-3.5" /> Dismiss
                        </button>
                        <button
                          id={`delete-content-rep-btn-${rep.id}`}
                          onClick={() => onReportAction(rep.id, "delete_message")}
                          className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold rounded-lg transition border border-rose-100 flex items-center gap-1 cursor-pointer"
                          title="Delete offensive message text"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete Msg
                        </button>
                        <button
                          id={`ban-defendant-rep-btn-${rep.id}`}
                          onClick={() => onReportAction(rep.id, "ban_user")}
                          className="px-2.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-lg transition flex items-center gap-1 shadow-sm cursor-pointer"
                          title="Ban the defendant user & delete message"
                        >
                          <UserX className="w-3.5 h-3.5" /> Deactivate User
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        ) : null}

        {activeTab === "logs" ? (
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[400px]">
            {/* Category filter buttons */}
            <div className="p-4 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-2">
                {["all", "auth", "message", "group", "call", "admin", "ai"].map((cat) => (
                  <button
                    key={cat}
                    id={`log-filter-${cat}`}
                    onClick={() => setLogFilter(cat)}
                    className={`px-2.5 py-1 text-xs font-bold rounded-lg uppercase tracking-wider transition ${
                      logFilter === cat
                        ? "bg-slate-900 text-white"
                        : "bg-white text-slate-500 border border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="relative w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  id="admin-log-search"
                  type="text"
                  placeholder="Search logs pattern..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-1.5 bg-white text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-slate-400 transition"
                />
              </div>
            </div>

            {/* Log lines viewport */}
            <div className="flex-1 p-4 font-mono text-xs overflow-y-auto space-y-2 bg-slate-950 text-slate-200 scrollbar-thin">
              {filteredLogs.length === 0 ? (
                <p className="text-slate-500 italic text-center py-6 font-semibold">No matching audit logs recorded.</p>
              ) : (
                filteredLogs.map((log) => {
                  const colors: { [key: string]: string } = {
                    auth: "text-blue-400",
                    message: "text-emerald-400",
                    group: "text-amber-400",
                    call: "text-purple-400",
                    admin: "text-rose-400",
                    ai: "text-cyan-400",
                  };
                  return (
                    <div key={log.id} className="flex gap-4 border-b border-slate-900/60 pb-1.5 hover:bg-slate-900/30 px-2 rounded font-sans">
                      <span className="text-slate-500 flex-shrink-0">
                        [{new Date(log.timestamp).toLocaleTimeString()}]
                      </span>
                      <span className={`font-bold flex-shrink-0 uppercase tracking-wider w-16 ${colors[log.category] || "text-slate-300"}`}>
                        {log.category}
                      </span>
                      <span className="text-slate-300 leading-relaxed break-all">
                        {log.message}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        ) : null}
      </div>

      {/* MODAL / POPUP: User edit form */}
      {editingUser && (
        <div className="absolute inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50 backdrop-blur-sm animate-fade-in font-sans">
          <form
            onSubmit={handleSaveEditUser}
            className="bg-white rounded-2xl border border-slate-200 p-6 w-full max-w-md shadow-2xl space-y-4 animate-scale-up"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <Shield className="w-5 h-5 text-emerald-600" /> Edit Enterprise Profile
              </h3>
              <button
                type="button"
                id="cancel-edit-user"
                onClick={() => setEditingUser(null)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Display Name</label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full bg-slate-50 text-xs border border-slate-200 rounded-lg px-3 py-2 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Phone line</label>
                  <input
                    type="text"
                    required
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="w-full bg-slate-50 text-xs border border-slate-200 rounded-lg px-2.5 py-2 focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Line Role (RBAC)</label>
                  <select
                    value={editRole}
                    onChange={(e) => setEditRole(e.target.value as any)}
                    className="w-full bg-slate-50 text-xs border border-slate-200 rounded-lg px-2 py-2 focus:outline-none font-bold"
                  >
                    <option value="admin">🔧 admin</option>
                    <option value="user">👤 user</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Corporate Email</label>
                <input
                  type="email"
                  required
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full bg-slate-50 text-xs border border-slate-200 rounded-lg px-3 py-2 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Handset Bio</label>
                <textarea
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  className="w-full bg-slate-50 text-xs border border-slate-200 rounded-lg px-3 py-2 focus:outline-none h-16 resize-none"
                />
              </div>
            </div>

            <div className="flex gap-2 justify-end pt-3 border-t border-slate-100">
              <button
                type="button"
                id="cancel-user-edit-btn"
                onClick={() => setEditingUser(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold transition"
              >
                Discard
              </button>
              <button
                type="submit"
                id="save-user-edit-btn"
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold transition flex items-center gap-1"
              >
                <Check className="w-4 h-4" /> Save Authority Profiles
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
