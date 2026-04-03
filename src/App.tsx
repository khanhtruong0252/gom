/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { 
  LayoutGrid, 
  BarChart3, 
  Users, 
  DollarSign, 
  UserCog, 
  CheckSquare, 
  FileText, 
  Clock, 
  Target, 
  Search, 
  Plus, 
  X, 
  LogOut, 
  Download, 
  Upload, 
  Eye, 
  Trash2, 
  Key, 
  Edit3, 
  ChevronLeft, 
  ChevronRight, 
  Table, 
  AlertTriangle, 
  Lock, 
  Bell, 
  Calendar,
  TrendingUp,
  TrendingDown,
  MoreVertical,
  CheckCircle2,
  AlertCircle,
  Settings,
  User,
  Database,
  History,
  EyeOff,
  Menu,
  Sun,
  Moon
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area
} from 'recharts';
import { cn } from "@/src/lib/utils";

// --- Types & Constants ---
type Stage = "Tiếp cận" | "Khảo sát" | "Đề xuất" | "Thương lượng" | "Thành công" | "Thất bại";
const STAGES: Stage[] = ["Tiếp cận", "Khảo sát", "Đề xuất", "Thương lượng", "Thành công", "Thất bại"];
const STAGE_COLORS: Record<Stage, string> = {
  "Tiếp cận": "#0054A6", // TPCOMS Blue
  "Khảo sát": "#3b82f6",
  "Đề xuất": "#F7941D", // TPCOMS Orange
  "Thương lượng": "#06b6d4",
  "Thành công": "#10b981",
  "Thất bại": "#ef4444"
};

const PROGRESS_STEPS = [
  { key: "contacted", label: "Liên hệ" },
  { key: "meeting", label: "Gặp mặt" },
  { key: "needs", label: "Nhu cầu" },
  { key: "proposal", label: "Đề xuất" },
  { key: "negotiating", label: "Thương lượng" },
  { key: "closed", label: "Hoàn tất" }
];

const SOURCES = ["Website", "Facebook Ads", "Google Ads", "Giới thiệu", "Cold call", "Triển lãm", "LinkedIn", "Zalo", "Email Marketing", "Khác"];
const CUSTOMER_TYPES = {
  new: { label: "Mới", color: "text-blue-700 bg-blue-50 border-blue-100" },
  existing: { label: "Đã mua", color: "text-emerald-600 bg-emerald-50 border-emerald-100" },
  churned: { label: "Đã mất", color: "text-rose-600 bg-rose-50 border-rose-100" }
};

const LOSS_REASONS = ["Giá cao hơn đối thủ", "Khách chọn đối thủ cạnh tranh", "Khách hủy nhu cầu", "Thời điểm chưa phù hợp", "Ngân sách không đủ", "Mất liên lạc", "Lý do khác"];

// --- Helpers ---
const formatMoney = (v: number) => new Intl.NumberFormat("vi-VN").format(v);
const formatShortMoney = (v: number) => {
  if (v >= 1e9) return (v / 1e9).toFixed(1) + " tỷ";
  if (v >= 1e6) return (v / 1e6).toFixed(0) + " triệu";
  return formatMoney(v) + " ₫";
};
const getToday = () => new Date().toISOString().slice(0, 10);
const daysSince = (dateStr: string | undefined) => {
  if (!dateStr) return 999;
  return Math.floor((new Date().getTime() - new Date(dateStr).getTime()) / 864e5);
};

// --- Components ---
const Badge = ({ children, className }: { children: React.ReactNode, className?: string }) => (
  <span className={cn("px-2.5 py-0.5 rounded-full text-[11px] font-semibold border", className)}>
    {children}
  </span>
);

const Card = ({ children, className, title, action }: { children: React.ReactNode, className?: string, title?: string, action?: React.ReactNode }) => (
  <motion.div 
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    whileHover={{ y: -2 }}
    className={cn("bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden", className)}
  >
    {(title || action) && (
      <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/30">
        {title && <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight">{title}</h3>}
        {action}
      </div>
    )}
    <div className="p-6">{children}</div>
  </motion.div>
);

const Modal = ({ title, onClose, children, maxWidth = "max-w-md" }: { title: string, onClose: () => void, children: React.ReactNode, maxWidth?: string }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn("bg-white rounded-2xl shadow-2xl w-full overflow-hidden", maxWidth)}
    >
      <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
        <h3 className="text-base font-bold text-slate-900">{title}</h3>
        <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
          <X size={18} />
        </button>
      </div>
      <div className="p-6 max-h-[85vh] overflow-y-auto">
        {children}
      </div>
    </motion.div>
  </div>
);

const FormField = ({ label, children, error, required }: { label: string, children: React.ReactNode, error?: string, required?: boolean }) => (
  <div className="mb-4">
    <label className={cn("block text-xs font-bold mb-1.5 uppercase tracking-wider", error ? "text-rose-500" : "text-slate-500")}>
      {label} {required && <span className="text-rose-500">*</span>}
    </label>
    {children}
    {error && <p className="mt-1 text-[10px] font-medium text-rose-500">{error}</p>}
  </div>
);

const Input = (props: React.InputHTMLAttributes<HTMLInputElement>) => (
  <input 
    {...props} 
    className={cn(
      "w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700 transition-all",
      props.className
    )}
  />
);

const Select = (props: React.SelectHTMLAttributes<HTMLSelectElement>) => (
  <select 
    {...props} 
    className={cn(
      "w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700 transition-all appearance-none",
      props.className
    )}
  />
);

const Button = ({ children, variant = "primary", className, ...props }: { children: React.ReactNode, variant?: "primary" | "secondary" | "danger" | "ghost" | "outline" | "orange", className?: string } & React.ButtonHTMLAttributes<HTMLButtonElement>) => {
  const variants = {
    primary: "bg-[#0054A6] text-white hover:bg-blue-800 shadow-sm shadow-blue-200",
    orange: "bg-[#F7941D] text-white hover:bg-orange-600 shadow-sm shadow-orange-200",
    secondary: "bg-slate-100 text-slate-700 hover:bg-slate-200",
    danger: "bg-rose-600 text-white hover:bg-rose-700 shadow-sm shadow-rose-200",
    ghost: "bg-transparent text-slate-600 hover:bg-slate-100",
    outline: "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
  };
  
  return (
    <button 
      {...props} 
      className={cn(
        "inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed",
        variants[variant],
        className
      )}
    >
      {children}
    </button>
  );
};

// --- Main App ---
export default function App() {
  // State
  const [user, setUser] = useState<any>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [tab, setTab] = useState("dashboard");
  const [sideOpen, setSideOpen] = useState(true);
  const [search, setSearch] = useState("");
  const [isMobile, setIsMobile] = useState(false);

  // Handle Responsive
  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
      if (mobile) setSideOpen(false);
      else setSideOpen(true);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);
  const [modal, setModal] = useState<string | null>(null);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [viewC, setViewC] = useState<any>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordSettings, setShowPasswordSettings] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [editingCust, setEditingCust] = useState<any>(null);
  const [drillDown, setDrillDown] = useState<{ type: string, title: string, data: any[] } | null>(null);
  const [logs, setLogs] = useState<any[]>(() => {
    const saved = localStorage.getItem("crm_logs");
    return saved ? JSON.parse(saved) : [
      { id: Date.now(), text: "Hệ thống khởi tạo", time: new Date().toLocaleString(), type: "system" }
    ];
  });

  // Persistence: Logs
  useEffect(() => {
    localStorage.setItem("crm_logs", JSON.stringify(logs));
  }, [logs]);

  const addNotification = (text: string, type: "success" | "error" | "info" = "success") => {
    const id = Date.now();
    setNotifications(prev => [...prev, { id, text, type }]);
    setTimeout(() => setNotifications(prev => prev.filter(n => n.id !== id)), 3000);
  };

  const addLog = (text: string, type: "system" | "user" | "data" = "user") => {
    setLogs(prev => [{ id: Date.now(), text, time: new Date().toLocaleString(), type }, ...prev].slice(0, 50));
    addNotification(text, type === "data" ? "success" : "info");
  };

  // Persistence: Remember Login
  useEffect(() => {
    const savedUser = localStorage.getItem("crm_user");
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        localStorage.removeItem("crm_user");
      }
    }
    setIsAuthLoading(false);
  }, []);

  const handleLogin = (u: any, remember: boolean) => {
    setUser(u);
    addLog(`Người dùng ${u.name} đăng nhập`, "user");
    if (remember) {
      localStorage.setItem("crm_user", JSON.stringify(u));
    } else {
      localStorage.removeItem("crm_user");
    }
  };

  const handleLogout = () => {
    addLog(`Người dùng ${user?.name} đăng xuất`, "user");
    setUser(null);
    localStorage.removeItem("crm_user");
  };

  const handleDeleteCustomer = (id: number) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa khách hàng này?")) {
      const c = custs.find(x => x.id === id);
      setCusts(custs.filter(x => x.id !== id));
      addLog(`Đã xóa khách hàng: ${c?.name}`, "data");
    }
  };

  const handleUpdateCustomer = (updated: any) => {
    setCusts(custs.map(c => c.id === updated.id ? updated : c));
    addLog(`Đã cập nhật thông tin khách hàng: ${updated.name}`, "data");
    setModal(null);
    setEditingCust(null);
  };

  const handleAddNote = (custId: number, text: string) => {
    if (!text.trim()) return;
    const newNote = { t: new Date().toLocaleString(), text };
    setCusts(custs.map(c => {
      if (c.id === custId) {
        return { ...c, notes: [newNote, ...(c.notes || [])] };
      }
      return c;
    }));
    addLog(`Đã thêm ghi chú cho khách hàng ID: ${custId}`, "data");
  };
  
  // Data State (Mocking initial data from user's code)
  const [custs, setCusts] = useState<any[]>(() => {
    const saved = localStorage.getItem("crm_custs");
    return saved ? JSON.parse(saved) : [
      {id:1,name:"Công ty TNHH ABC Technology",contact:"Nguyễn Văn An",phone:"0901234567",email:"an.nv@abctech.vn",industry:"Công nghệ thông tin",source:"Website",notes:[],created:"2026-01-15",progress:["contacted","meeting","needs"],assignedTo:2,tags:["VIP"],typeOverride:null,nextAction:"Gọi xác nhận lịch demo",nextDate:"2026-04-05",lastContact:"2026-04-02"},
      {id:2,name:"Tập đoàn XYZ Finance",contact:"Trần Thị Bình",phone:"0912345678",email:"binh.tt@xyzfinance.vn",industry:"Tài chính",source:"Giới thiệu",notes:[],created:"2026-02-01",progress:["contacted","meeting"],assignedTo:3,tags:[],typeOverride:null,nextAction:"Hẹn gặp CFO",nextDate:"2026-04-10",lastContact:"2026-04-02"},
      {id:3,name:"Startup DEF Education",contact:"Lê Văn Cường",phone:"0923456789",email:"cuong.lv@defedu.vn",industry:"Giáo dục",source:"Cold call",notes:[],created:"2026-02-20",progress:["contacted"],assignedTo:2,tags:[],typeOverride:null,nextAction:"Gửi tài liệu giới thiệu",nextDate:"2026-04-04",lastContact:"2026-03-25"},
      {id:4,name:"Nhà máy GHI Manufacturing",contact:"Phạm Thị Dung",phone:"0934567890",email:"dung.pt@ghimfg.vn",industry:"Sản xuất",source:"Triển lãm",notes:[],created:"2026-03-05",progress:["contacted","meeting","needs","proposal"],assignedTo:4,tags:["VIP"],typeOverride:null,nextAction:"Gửi báo giá chính thức",nextDate:"2026-04-06",lastContact:"2026-04-01"},
      {id:5,name:"Chuỗi cửa hàng KLM Retail",contact:"Hoàng Văn Em",phone:"0945678901",email:"em.hv@klmretail.vn",industry:"Bán lẻ",source:"Facebook Ads",notes:[],created:"2026-03-10",progress:["contacted","meeting","needs"],assignedTo:3,tags:[],typeOverride:null,nextAction:"Demo hệ thống POS",nextDate:"2026-04-07",lastContact:"2026-03-20"},
    ];
  });
  
  const [deals, setDeals] = useState<any[]>(() => {
    const saved = localStorage.getItem("crm_deals");
    return saved ? JSON.parse(saved) : [
      {id:1,title:"Triển khai gói Enterprise cho ABC Tech",customerId:1,value:450e6,stage:"Thành công",ownerId:2,probability:100,closeDate:"2026-03-20",notes:"Đã ký hợp đồng"},
      {id:2,title:"Tư vấn giải pháp tài chính XYZ",customerId:2,value:280e6,stage:"Thương lượng",ownerId:3,probability:60,closeDate:"2026-04-15",notes:"Đang thương lượng"},
      {id:3,title:"Nền tảng học tập trực tuyến DEF",customerId:3,value:150e6,stage:"Đề xuất",ownerId:2,probability:30,closeDate:"2026-05-01",notes:"Chờ phản hồi"},
      {id:4,title:"Hệ thống ERP cho nhà máy GHI",customerId:4,value:620e6,stage:"Khảo sát",ownerId:4,probability:15,closeDate:"2026-04-08",notes:"Khảo sát thực tế"},
      {id:5,title:"Hệ thống POS cho chuỗi KLM",customerId:5,value:95e6,stage:"Đề xuất",ownerId:3,probability:40,closeDate:"2026-04-05",notes:"Đã demo lần 1"},
      {id:6,title:"Mở rộng ABC Tech giai đoạn 2",customerId:1,value:320e6,stage:"Thương lượng",ownerId:4,probability:55,closeDate:"2026-05-10",notes:"Upsell"},
      {id:7,title:"Bảo hiểm kỹ thuật số XYZ",customerId:2,value:180e6,stage:"Tiếp cận",ownerId:2,probability:10,closeDate:"2026-07-01",notes:"Mới tiếp cận"},
      {id:8,title:"Gói dịch vụ cũ — đã hủy",customerId:3,value:90e6,stage:"Thất bại",ownerId:3,probability:0,closeDate:"2026-01-15",notes:"Đối thủ",lossReason:"Khách chọn đối thủ cạnh tranh"},
    ];
  });

  // Save data to localStorage
  useEffect(() => {
    localStorage.setItem("crm_custs", JSON.stringify(custs));
  }, [custs]);

  useEffect(() => {
    localStorage.setItem("crm_deals", JSON.stringify(deals));
  }, [deals]);

  const exportToCSV = (data: any[], filename: string) => {
    if (data.length === 0) return;
    const headers = Object.keys(data[0]).join(",");
    const rows = data.map(obj => 
      Object.values(obj).map(val => 
        typeof val === 'string' ? `"${val.replace(/"/g, '""')}"` : val
      ).join(",")
    );
    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${filename}_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addLog(`Xuất dữ liệu ${filename} ra file CSV`, "data");
  };

  const [users] = useState([
    {id:1,email:"khanhtruong",password:"admin123@@@!#",name:"Khánh Trương",role:"admin",avatar:"KT"},
    {id:2,email:"minh",password:"Minh@sales24",name:"Nguyễn Minh",role:"sales",avatar:"NM",target:500e6},
    {id:3,email:"huong",password:"Huong@sales24",name:"Trần Hương",role:"sales",avatar:"TH",target:400e6},
    {id:4,email:"long",password:"Long@sales24",name:"Phạm Long",role:"sales",avatar:"PL",target:450e6},
  ]);

  // Derived Data
  const isA = user?.role === "admin";
  const filteredDeals = deals.filter(d => {
    const matchesUser = isA || d.ownerId === user?.id;
    const matchesSearch = d.title.toLowerCase().includes(search.toLowerCase());
    return matchesUser && matchesSearch;
  });
  const filteredCusts = custs.filter(c => {
    const matchesUser = isA || c.assignedTo === user?.id;
    const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase()) || 
                         c.contact.toLowerCase().includes(search.toLowerCase()) ||
                         c.phone.includes(search);
    return matchesUser && matchesSearch;
  });

  const myD = filteredDeals;
  const myC = filteredCusts;
  
  const totRev = myD.filter(d => d.stage === "Thành công").reduce((s, d) => s + d.value, 0);
  const pipeV = myD.filter(d => !["Thành công", "Thất bại"].includes(d.stage)).reduce((s, d) => s + d.value, 0);
  const wonN = myD.filter(d => d.stage === "Thành công").length;
  const lostN = myD.filter(d => d.stage === "Thất bại").length;
  const wr = (wonN + lostN) > 0 ? Math.round(wonN / (wonN + lostN) * 100) : 0;

  // Charts Data
  const stageData = useMemo(() => {
    return STAGES.filter(s => s !== "Thất bại").map(s => ({
      name: s,
      value: myD.filter(d => d.stage === s).length,
      amount: myD.filter(d => d.stage === s).reduce((sum, d) => sum + d.value, 0)
    }));
  }, [myD]);

  const revenueData = [
    { name: 'T1', value: 400 },
    { name: 'T2', value: 300 },
    { name: 'T3', value: 600 },
    { name: 'T4', value: 800 },
    { name: 'T5', value: 500 },
    { name: 'T6', value: 900 },
  ];

  // Login Check
  if (isAuthLoading) return <div className="min-h-screen bg-slate-950 flex items-center justify-center"><div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>;

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4 font-sans">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl p-8 w-full max-w-md shadow-2xl border-t-4 border-[#F7941D]"
        >
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-[#0054A6] rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-500/20">
              <Lock className="text-white" size={32} />
            </div>
            <h1 className="text-2xl font-black text-slate-900">TPCOMS CRM</h1>
            <p className="text-slate-500 text-sm mt-1">Hệ thống quản lý khách hàng chuyên nghiệp</p>
          </div>
          
          <form className="space-y-4" onSubmit={(e) => {
            e.preventDefault();
            setLoginError(null);
            const email = (e.target as any).email.value;
            const pw = (e.target as any).password.value;
            const remember = (e.target as any).remember.checked;
            const u = users.find(u => u.email === email && u.password === pw);
            if (u) handleLogin(u, remember);
            else setLoginError("Tên đăng nhập hoặc mật khẩu không chính xác!");
          }}>
            <FormField label="Tên đăng nhập">
              <Input name="email" placeholder="Nhập email hoặc username" required />
            </FormField>
            <FormField label="Mật khẩu">
              <div className="relative">
                <Input 
                  name="password" 
                  type={showPassword ? "text" : "password"} 
                  placeholder="••••••••" 
                  required 
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showPassword ? <Eye size={16} /> : <Lock size={16} />}
                </button>
              </div>
            </FormField>
            
            <AnimatePresence>
              {loginError && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-rose-50 border border-rose-100 rounded-lg p-3 flex items-center gap-2 text-rose-600 text-xs font-bold"
                >
                  <AlertCircle size={14} />
                  {loginError}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex items-center gap-2 mb-4">
              <input type="checkbox" name="remember" id="remember" className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
              <label htmlFor="remember" className="text-xs font-bold text-slate-600 cursor-pointer">Ghi nhớ đăng nhập</label>
            </div>
            <Button className="w-full py-3">Đăng nhập</Button>
          </form>
          
          <p className="text-center text-xs text-slate-400 mt-6">
            Quên mật khẩu? Liên hệ quản trị viên
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className={cn(
      "flex h-screen font-sans overflow-hidden transition-colors duration-300",
      darkMode ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-900"
    )}>
      {/* Sidebar Overlay for Mobile */}
      {isMobile && sideOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[60]" 
          onClick={() => setSideOpen(false)}
        />
      )}

      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ 
          width: sideOpen ? 260 : (isMobile ? 0 : 80),
          x: isMobile && !sideOpen ? -260 : 0
        }}
        className={cn(
          "bg-[#0054A6] text-slate-100 flex flex-col shrink-0 overflow-hidden border-r border-white/5 shadow-2xl z-[70]",
          isMobile && "fixed inset-y-0 left-0"
        )}
      >
        <div className={cn("p-6 flex items-center gap-3", !sideOpen && "justify-center")}>
          <div className="w-8 h-8 bg-[#F7941D] rounded-lg flex items-center justify-center shrink-0 shadow-lg shadow-orange-900/20">
            <BarChart3 size={18} className="text-white" />
          </div>
          {sideOpen && (
            <motion.div 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="font-black text-white text-lg tracking-tight whitespace-nowrap"
            >
              TPCOMS CRM
            </motion.div>
          )}
        </div>

        <nav className="flex-1 px-3 space-y-1 mt-4">
          {[
            { id: "dashboard", icon: LayoutGrid, label: "Tổng quan" },
            { id: "pipeline", icon: BarChart3, label: "Giao dịch" },
            { id: "customers", icon: Users, label: "Khách hàng" },
            { id: "logs", icon: History, label: "Nhật ký" },
            { id: "settings", icon: Settings, label: "Cài đặt" },
          ].map(item => (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all duration-300 relative group",
                tab === item.id 
                  ? "bg-white/10 text-white shadow-lg border border-white/10" 
                  : "text-blue-100 hover:bg-white/5 hover:text-white",
                !sideOpen && "justify-center px-0"
              )}
              title={!sideOpen ? item.label : ""}
            >
              <item.icon size={18} className={cn(tab === item.id ? "text-[#F7941D]" : "text-blue-200")} />
              {sideOpen && (
                <motion.span 
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="whitespace-nowrap"
                >
                  {item.label}
                </motion.span>
              )}
              {tab === item.id && sideOpen && (
                <motion.div 
                  layoutId="active-tab" 
                  className="ml-auto w-1.5 h-1.5 rounded-full bg-[#F7941D]" 
                />
              )}
              {!sideOpen && tab === item.id && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-[#F7941D] rounded-r-full" />
              )}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10">
          {!sideOpen && (
            <div className="flex justify-center mb-4">
              <div className="relative w-12 h-12 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90">
                  <circle cx="24" cy="24" r="20" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="4" />
                  <circle cx="24" cy="24" r="20" fill="none" stroke="#F7941D" strokeWidth="4" strokeDasharray="125.6" strokeDashoffset={125.6 * (1 - (wr / 100))} strokeLinecap="round" />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center text-[10px] font-black text-white">
                  {wr}%
                </div>
              </div>
            </div>
          )}
          <div className={cn(
            "flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/5 transition-all duration-300",
            !sideOpen && "justify-center p-2"
          )}>
            <div className="w-10 h-10 rounded-full bg-[#F7941D] flex items-center justify-center text-white font-black text-sm shrink-0 shadow-lg shadow-orange-900/20">
              {user.avatar}
            </div>
            {sideOpen && (
              <motion.div 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex-1 min-w-0"
              >
                <p className="text-xs font-black text-white truncate uppercase tracking-wider">{user.name}</p>
                <p className="text-[10px] font-bold text-blue-200 uppercase">{user.role}</p>
              </motion.div>
            )}
            {sideOpen && (
              <button 
                onClick={handleLogout}
                className="p-2 text-blue-200 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                title="Đăng xuất"
              >
                <LogOut size={16} />
              </button>
            )}
          </div>
          {!sideOpen && (
            <button 
              onClick={handleLogout}
              className="mt-2 w-full flex justify-center p-3 text-blue-200 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-all"
              title="Đăng xuất"
            >
              <LogOut size={18} />
            </button>
          )}
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 sm:px-6 shrink-0 z-40">
          <div className="flex items-center gap-2 sm:gap-4">
            <button onClick={() => setSideOpen(!sideOpen)} className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors">
              {isMobile ? <Menu size={20} /> : (sideOpen ? <ChevronLeft size={20} /> : <ChevronRight size={20} />)}
            </button>
            <h2 className="text-base sm:text-lg font-black text-slate-900 capitalize truncate max-w-[100px] sm:max-w-none">{tab}</h2>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {!isMobile && (
              <Button 
                variant="outline" 
                className="border-emerald-200 text-emerald-600 hover:bg-emerald-50 hidden md:flex"
                onClick={() => {
                  const win = window.open("https://docs.google.com/spreadsheets/", "_blank");
                  if (win) win.focus();
                  alert("Tính năng đồng bộ Google Sheets đang được phát triển.");
                }}
              >
                <Table size={16} className="text-emerald-500" />
                Google Sheets
              </Button>
            )}
            <div className="relative group/search">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within/search:text-blue-500 transition-colors" size={16} />
              <input 
                placeholder={isMobile ? "" : "Tìm kiếm..."} 
                className={cn(
                  "pl-10 py-2 bg-slate-100 border-none rounded-full text-sm focus:ring-2 focus:ring-blue-500/20 transition-all",
                  isMobile ? "w-10 focus:w-48 pr-4" : "w-64 pr-12"
                )}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {!isMobile && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2 px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[10px] font-black text-slate-400 shadow-sm">
                  ⌘K
                </div>
              )}
            </div>
            <button 
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 text-slate-500 hover:bg-slate-100 rounded-full transition-colors"
              title={darkMode ? "Chế độ sáng" : "Chế độ tối"}
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button className="p-2 text-slate-500 hover:bg-slate-100 rounded-full relative">
              <Bell size={20} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full border-2 border-white" />
            </button>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {tab === "dashboard" && (
            <div className="space-y-6">
              {/* Stats Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                {[
                  { label: "Doanh thu", val: formatShortMoney(totRev), icon: DollarSign, color: "text-emerald-600", bg: "bg-emerald-50", trend: "+12.5%", up: true, border: "border-l-emerald-500", onClick: () => setDrillDown({ type: 'revenue', title: 'Chi tiết Doanh thu', data: deals.filter(d => d.stage === "Thành công") }) },
                  { label: "Đang xử lý", val: formatShortMoney(pipeV), icon: Clock, color: "text-[#0054A6]", bg: "bg-blue-50", trend: "+5.2%", up: true, border: "border-l-[#0054A6]", onClick: () => setDrillDown({ type: 'processing', title: 'Giao dịch đang xử lý', data: deals.filter(d => !["Thành công", "Thất bại"].includes(d.stage)) }) },
                  { label: "Khách hàng", val: myC.length, icon: Users, color: "text-[#F7941D]", bg: "bg-orange-50", trend: "+8.4%", up: true, border: "border-l-[#F7941D]" },
                  { label: "Tỷ lệ chốt", val: `${wr}%`, icon: Target, color: "text-indigo-600", bg: "bg-indigo-50", trend: "-2.1%", up: false, border: "border-l-indigo-500" },
                ].map((s, i) => (
                  <div key={i} onClick={s.onClick} className={cn(s.onClick && "cursor-pointer")}>
                    <Card className={cn("relative overflow-hidden group border-l-4 h-full transition-all duration-300", s.border, s.onClick && "hover:shadow-lg hover:-translate-y-1")}>
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{s.label}</p>
                          <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">{s.val}</h3>
                          <div className="flex items-center gap-1.5 mt-2">
                            <div className={cn(
                              "flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-black",
                              s.up ? "bg-emerald-100 text-emerald-600" : "bg-rose-100 text-rose-600"
                            )}>
                              {s.up ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                              {s.trend}
                            </div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase hidden sm:inline">vs tháng trước</span>
                          </div>
                        </div>
                        <div className={cn("w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl flex items-center justify-center shrink-0 shadow-lg shadow-slate-200 group-hover:scale-110 transition-transform duration-500", s.bg, s.color)}>
                          <s.icon size={isMobile ? 20 : 24} />
                        </div>
                      </div>
                    </Card>
                  </div>
                ))}
              </div>

              {/* Charts Row */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card title="Phân bổ Giao dịch" className="lg:col-span-2">
                  <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={stageData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                        <Tooltip 
                          contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                          cursor={{ fill: '#f8fafc' }}
                        />
                        <Bar 
                          dataKey="value" 
                          fill="#0054A6" 
                          radius={[4, 4, 0, 0]} 
                          barSize={40} 
                          onClick={(data) => setDrillDown({ type: 'stage', title: `Giao dịch: ${data.name}`, data: deals.filter(d => d.stage === data.name) })}
                          className="cursor-pointer"
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </Card>

                <Card title="Bảng xếp hạng Sales">
                  <div className="space-y-6">
                    {users.filter(u => u.role === "sales").map((u, i) => {
                      const sales = deals.filter(d => d.ownerId === u.id && d.stage === "Thành công").reduce((s, d) => s + d.value, 0);
                      const target = u.target || 500e6;
                      const percent = Math.min(Math.round((sales / target) * 100), 100);
                      
                      return (
                        <div key={u.id} className="space-y-3 cursor-pointer group/item p-2 rounded-xl hover:bg-slate-50 transition-colors" onClick={() => setDrillDown({ type: 'salesperson', title: `Chi tiết Sales: ${u.name}`, data: deals.filter(d => d.ownerId === u.id) })}>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className={cn(
                                "w-8 h-8 rounded-full flex items-center justify-center text-xs font-black",
                                i === 0 ? "bg-amber-100 text-amber-600 ring-4 ring-amber-50" : "bg-slate-100 text-slate-500"
                              )}>
                                {i + 1}
                              </div>
                              <div>
                                <p className="text-sm font-black text-slate-900">{u.name}</p>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Mục tiêu: {formatShortMoney(target)}</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-black text-slate-900">{formatShortMoney(sales)}</p>
                              <p className={cn("text-[10px] font-black uppercase", percent >= 100 ? "text-emerald-500" : "text-blue-500")}>{percent}%</p>
                            </div>
                          </div>
                          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${percent}%` }}
                              className={cn(
                                "h-full rounded-full transition-all duration-1000",
                                percent >= 100 ? "bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.4)]" : 
                                percent > 50 ? "bg-[#0054A6]" : "bg-[#F7941D]"
                              )}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </Card>
              </div>

              {/* Recent Activity Row */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card title="Hoạt động gần đây">
                  <div className="space-y-4">
                    {logs.slice(0, 5).map(log => (
                      <div key={log.id} className="flex items-start gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
                        <div className={cn(
                          "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                          log.type === "system" ? "bg-slate-100 text-slate-500" :
                          log.type === "data" ? "bg-emerald-100 text-emerald-600" : "bg-blue-100 text-blue-600"
                        )}>
                          {log.type === "system" ? <Settings size={14} /> :
                           log.type === "data" ? <Database size={14} /> : <User size={14} />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-slate-900 truncate">{log.text}</p>
                          <p className="text-[10px] text-slate-400 font-bold uppercase mt-0.5">{log.time}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
                
                <Card title="Giao dịch mới nhất">
                  <div className="space-y-4">
                    {deals.slice(-5).reverse().map(deal => (
                      <div key={deal.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 font-black text-xs">
                            {formatShortMoney(deal.value).slice(0, 2)}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-900">{deal.title}</p>
                            <p className="text-[10px] font-bold text-slate-400 uppercase">{custs.find(c => c.id === deal.customerId)?.name}</p>
                          </div>
                        </div>
                        <Badge className={cn(
                          "text-[10px] font-black uppercase",
                          deal.stage === "Thành công" ? "bg-emerald-50 text-emerald-600 border-emerald-100" :
                          deal.stage === "Thất bại" ? "bg-rose-50 text-rose-600 border-rose-100" :
                          "bg-blue-50 text-blue-600 border-blue-100"
                        )}>
                          {deal.stage}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>

              {/* Recent Activity & Tasks */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card title="Việc cần làm hôm nay" action={<Button variant="ghost" className="text-xs">Xem tất cả</Button>}>
                  <div className="space-y-4">
                    {custs.filter(c => c.nextDate === getToday()).map(c => (
                      <div key={c.id} className="flex items-start gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors group">
                        <div className="mt-0.5">
                          <CheckCircle2 size={18} className="text-slate-300 group-hover:text-emerald-500 cursor-pointer transition-colors" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-bold text-slate-900">{c.nextAction}</p>
                          <p className="text-xs text-slate-500">{c.name} • {c.contact}</p>
                        </div>
                        <Badge className="bg-blue-50 text-blue-600 border-blue-100">Hôm nay</Badge>
                      </div>
                    ))}
                    {custs.filter(c => c.nextDate === getToday()).length === 0 && (
                      <div className="text-center py-8 text-slate-400 text-sm">Không có công việc nào hôm nay.</div>
                    )}
                  </div>
                </Card>

                <Card title="Giao dịch sắp chốt" action={<Button variant="ghost" className="text-xs">Xem Pipeline</Button>}>
                  <div className="space-y-4">
                    {deals.slice(0, 4).map(d => (
                      <div key={d.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center text-slate-500">
                            <DollarSign size={20} />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-900">{d.title}</p>
                            <p className="text-xs text-slate-500">Hạn: {d.closeDate}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-black text-slate-900">{formatShortMoney(d.value)}</p>
                          <p className="text-[10px] font-bold text-blue-600 uppercase">{d.stage}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>
            </div>
          )}

          {tab === "pipeline" && (
            <div className="flex flex-col h-full space-y-4 sm:space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Quy trình bán hàng</h2>
                  <p className="text-xs sm:text-sm text-slate-500 font-medium">Quản lý các cơ hội kinh doanh theo từng giai đoạn</p>
                </div>
                <div className="flex gap-2 w-full sm:w-auto">
                  <Button variant="outline" size="sm" className="flex-1 sm:flex-none" onClick={() => exportToCSV(myD, "deals")}>
                    <Download size={14} className="mr-2" /> Xuất
                  </Button>
                  <Button variant="orange" size="sm" className="flex-1 sm:flex-none" onClick={() => setModal("deal")}>
                    <Plus size={14} className="mr-2" /> Mới
                  </Button>
                </div>
              </div>

              {/* Kanban Board */}
              <div className="flex-1 overflow-x-auto pb-4 -mx-6 px-6">
                <div className="flex gap-4 sm:gap-6 min-w-max h-full items-start">
                  {STAGES.map(stage => {
                    const stageDeals = myD.filter(d => d.stage === stage);
                    const totalValue = stageDeals.reduce((sum, d) => sum + d.value, 0);
                    
                    return (
                      <div key={stage} className="w-[280px] sm:w-[320px] flex flex-col bg-slate-100/50 rounded-2xl p-4 border border-slate-200/60 max-h-full">
                        <div className="flex items-center justify-between mb-4 px-1">
                          <div className="flex items-center gap-2">
                            <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight">{stage}</h3>
                            <span className="px-2 py-0.5 bg-white border border-slate-200 rounded-full text-[10px] font-black text-slate-500">
                              {stageDeals.length}
                            </span>
                          </div>
                          <p className="text-xs font-black text-blue-600">{formatShortMoney(totalValue)}</p>
                        </div>

                        <div className="flex-1 space-y-3 overflow-y-auto pr-1 custom-scrollbar">
                          {stageDeals.map(deal => (
                            <motion.div
                              key={deal.id}
                              layoutId={`deal-${deal.id}`}
                              className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-blue-200 transition-all cursor-pointer group"
                              onClick={() => {
                                const c = custs.find(cust => cust.id === deal.customerId);
                                if (c) setViewC(c);
                              }}
                            >
                              <div className="flex justify-between items-start mb-2">
                                <p className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors leading-tight">{deal.title}</p>
                                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                                  {STAGES.indexOf(deal.stage) > 0 && (
                                    <button 
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        const prevStage = STAGES[STAGES.indexOf(deal.stage) - 1];
                                        setDeals(deals.map(d => d.id === deal.id ? { ...d, stage: prevStage } : d));
                                      }}
                                      className="p-1 text-slate-300 hover:text-amber-500"
                                    >
                                      <ChevronLeft size={14} />
                                    </button>
                                  )}
                                  {STAGES.indexOf(deal.stage) < STAGES.length - 1 && (
                                    <button 
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        const nextStage = STAGES[STAGES.indexOf(deal.stage) + 1];
                                        setDeals(deals.map(d => d.id === deal.id ? { ...d, stage: nextStage } : d));
                                      }}
                                      className="p-1 text-slate-300 hover:text-emerald-500"
                                    >
                                      <ChevronRight size={14} />
                                    </button>
                                  )}
                                </div>
                              </div>
                              <p className="text-[10px] font-bold text-slate-400 uppercase mb-3">
                                {custs.find(c => c.id === deal.customerId)?.name}
                              </p>
                              <div className="flex items-center justify-between mt-auto">
                                <div className="flex -space-x-2">
                                  <div className="w-6 h-6 rounded-full bg-blue-100 border-2 border-white flex items-center justify-center text-[8px] font-black text-blue-600">
                                    {user.avatar}
                                  </div>
                                </div>
                                <p className="text-xs font-black text-slate-900">{formatShortMoney(deal.value)}</p>
                              </div>
                            </motion.div>
                          ))}
                          {stageDeals.length === 0 && (
                            <div className="h-24 border-2 border-dashed border-slate-200 rounded-xl flex items-center justify-center text-slate-400 text-[10px] font-bold uppercase">
                              Trống
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === "customers" && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-black text-slate-900">Danh sách khách hàng</h2>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => exportToCSV(myC, "customers")}>
                    <Download size={14} className="mr-2" /> Xuất CSV
                  </Button>
                  <Button variant="orange" size="sm" onClick={() => setModal("customer")}>
                    <Plus size={14} className="mr-2" /> Thêm khách hàng
                  </Button>
                </div>
              </div>
              <Card className="p-0 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Khách hàng</th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Liên hệ</th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Nguồn</th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Trạng thái</th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">Hành động tiếp</th>
                      <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {myC.map(c => (
                      <tr key={c.id} className="hover:bg-slate-50/50 transition-colors group">
                        <td className="px-6 py-4">
                          <p className="text-sm font-bold text-slate-900">{c.name}</p>
                          <p className="text-xs text-slate-500">{c.industry}</p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-sm text-slate-700 font-medium">{c.contact}</p>
                          <p className="text-xs text-slate-400">{c.phone}</p>
                        </td>
                        <td className="px-6 py-4">
                          <Badge className="bg-slate-100 text-slate-600 border-slate-200">{c.source}</Badge>
                        </td>
                        <td className="px-6 py-4">
                          <Badge className={CUSTOMER_TYPES.new.color}>Mới</Badge>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <Calendar size={14} className="text-blue-500" />
                            <span className="text-xs font-medium text-slate-700">{c.nextAction || "Chưa đặt"}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button 
                              onClick={() => setViewC(c)}
                              className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                              title="Xem chi tiết"
                            >
                              <Eye size={16} />
                            </button>
                            <button 
                              onClick={() => {
                                setEditingCust(c);
                                setModal("edit_customer");
                              }}
                              className="p-1.5 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                              title="Chỉnh sửa"
                            >
                              <Edit3 size={16} />
                            </button>
                            <button 
                              onClick={() => handleDeleteCustomer(c.id)}
                              className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                              title="Xóa"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        )}
        {tab === "logs" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-black text-slate-900">Nhật ký hoạt động</h2>
                <Button variant="ghost" size="sm" onClick={() => {
                  setLogs([{ id: Date.now(), text: "Nhật ký đã được làm mới", time: new Date().toLocaleString(), type: "system" }]);
                  addLog("Đã xóa nhật ký hoạt động", "system");
                }}>Xóa nhật ký</Button>
              </div>
              <Card className="p-0">
                <div className="divide-y divide-slate-100">
                  {logs.map(log => (
                    <div key={log.id} className="p-4 flex items-start gap-4 hover:bg-slate-50 transition-colors">
                      <div className={cn(
                        "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                        log.type === "system" ? "bg-slate-100 text-slate-500" :
                        log.type === "data" ? "bg-emerald-100 text-emerald-600" : "bg-blue-100 text-blue-600"
                      )}>
                        {log.type === "system" ? <Settings size={14} /> :
                         log.type === "data" ? <Database size={14} /> : <User size={14} />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-900">{log.text}</p>
                        <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">{log.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          )}

          {tab === "settings" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-black text-slate-900">Cài đặt tài khoản</h2>
              </div>
              <Card title="Thông tin cá nhân" className="max-w-md">
                <form onSubmit={(e) => {
                  e.preventDefault();
                  const name = (e.target as any).name.value;
                  const newPw = (e.target as any).newPassword.value;
                  const confirmPw = (e.target as any).confirmPassword.value;
                  
                  if (newPw && newPw !== confirmPw) {
                    alert("Mật khẩu xác nhận không khớp!");
                    return;
                  }
                  
                  const updatedUser = { ...user, name };
                  if (newPw) updatedUser.password = newPw;
                  
                  setUser(updatedUser);
                  localStorage.setItem("crm_user", JSON.stringify(updatedUser));
                  alert("Cập nhật thông tin thành công!");
                }}>
                  <FormField label="Họ và tên">
                    <Input name="name" defaultValue={user.name} required />
                  </FormField>
                  <FormField label="Email / Username">
                    <Input defaultValue={user.email} disabled className="bg-slate-50 cursor-not-allowed" />
                  </FormField>
                  <hr className="my-6 border-slate-100" />
                  <h4 className="text-xs font-black text-slate-400 uppercase mb-4">Đổi mật khẩu</h4>
                  <FormField label="Mật khẩu mới">
                    <div className="relative">
                      <Input 
                        name="newPassword" 
                        type={showPasswordSettings ? "text" : "password"} 
                        placeholder="Để trống nếu không đổi" 
                      />
                      <button 
                        type="button"
                        onClick={() => setShowPasswordSettings(!showPasswordSettings)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                      >
                        {showPasswordSettings ? <Eye size={16} /> : <Lock size={16} />}
                      </button>
                    </div>
                  </FormField>
                  <FormField label="Xác nhận mật khẩu">
                    <div className="relative">
                      <Input 
                        name="confirmPassword" 
                        type={showPasswordSettings ? "text" : "password"} 
                        placeholder="Nhập lại mật khẩu mới" 
                      />
                    </div>
                  </FormField>
                  <Button variant="orange" className="w-full mt-4">Lưu thay đổi</Button>
                </form>
              </Card>
            </div>
          )}
        </div>
      </main>

      {/* Quick Add FAB */}
      <div className="fixed bottom-8 right-8 z-40 group">
        <div className="absolute bottom-full right-0 mb-4 flex flex-col gap-2 opacity-0 translate-y-4 pointer-events-none group-hover:opacity-100 group-hover:translate-y-0 group-hover:pointer-events-auto transition-all duration-300">
          <button 
            onClick={() => setModal("customer")}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-full shadow-xl text-sm font-bold text-slate-700 hover:bg-slate-50 transition-all"
          >
            <Users size={16} className="text-blue-600" />
            Khách hàng
          </button>
          <button 
            onClick={() => setModal("deal")}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-full shadow-xl text-sm font-bold text-slate-700 hover:bg-slate-50 transition-all"
          >
            <DollarSign size={16} className="text-orange-600" />
            Giao dịch
          </button>
        </div>
        <button className="w-14 h-14 bg-[#F7941D] text-white rounded-full shadow-2xl shadow-orange-500/40 flex items-center justify-center hover:scale-110 active:scale-95 transition-all duration-300">
          <Plus size={28} />
        </button>
      </div>

      {/* Notifications */}
      <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 pointer-events-none">
        <AnimatePresence>
          {notifications.map(n => (
            <motion.div
              key={n.id}
              initial={{ opacity: 0, x: 20, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 20, scale: 0.9 }}
              className={cn(
                "px-4 py-3 rounded-xl shadow-xl border flex items-center gap-3 min-w-[280px] pointer-events-auto",
                n.type === "success" ? "bg-emerald-50 border-emerald-100 text-emerald-700" :
                n.type === "error" ? "bg-rose-50 border-rose-100 text-rose-700" :
                "bg-blue-50 border-blue-100 text-blue-700"
              )}
            >
              {n.type === "success" ? <CheckCircle2 size={18} /> : 
               n.type === "error" ? <AlertCircle size={18} /> : <Bell size={18} />}
              <span className="text-sm font-bold">{n.text}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Global Modals */}
      <AnimatePresence>
        {viewC && (
          <Modal title="Chi tiết Khách hàng" onClose={() => setViewC(null)} maxWidth="max-w-2xl">
            <div className="space-y-6">
              {/* Header Info */}
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-xl font-black text-slate-900">{viewC.name}</h2>
                  <p className="text-sm text-slate-500">{viewC.industry} • Nguồn: {viewC.source}</p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <Badge className={cn(
                    "text-[10px] font-black uppercase tracking-wider",
                    deals.some(d => d.customerId === viewC.id && d.stage === "Thành công") ? "bg-emerald-50 text-emerald-600 border-emerald-100" :
                    deals.some(d => d.customerId === viewC.id && !["Thành công", "Thất bại"].includes(d.stage)) ? "bg-blue-50 text-blue-600 border-blue-100" :
                    "bg-slate-50 text-slate-400 border-slate-100"
                  )}>
                    {deals.some(d => d.customerId === viewC.id && d.stage === "Thành công") ? "Khách hàng thân thiết" :
                     deals.some(d => d.customerId === viewC.id && !["Thành công", "Thất bại"].includes(d.stage)) ? "Đang theo đuổi" : "Tiềm năng"}
                  </Badge>
                  <p className="text-xs font-bold text-slate-400">ID: #{viewC.id}</p>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Tổng giao dịch</p>
                  <p className="text-lg font-black text-slate-900">
                    {deals.filter(d => d.customerId === viewC.id).length}
                  </p>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Giá trị</p>
                  <p className="text-lg font-black text-blue-600">
                    {formatShortMoney(deals.filter(d => d.customerId === viewC.id).reduce((s, d) => s + d.value, 0))}
                  </p>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Ngày tạo</p>
                  <p className="text-sm font-bold text-slate-700">12/03/2024</p>
                </div>
              </div>

              {/* Associated Deals */}
              <div className="space-y-3">
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight">Giao dịch liên quan</h3>
                <div className="space-y-2">
                  {deals.filter(d => d.customerId === viewC.id).map(d => (
                    <div key={d.id} className="flex items-center justify-between p-3 bg-white border border-slate-100 rounded-xl hover:border-blue-200 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "w-8 h-8 rounded-lg flex items-center justify-center",
                          d.stage === "Thành công" ? "bg-emerald-50 text-emerald-600" : "bg-blue-50 text-blue-600"
                        )}>
                          <DollarSign size={16} />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900">{d.title}</p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase">{d.stage}</p>
                        </div>
                      </div>
                      <p className="text-sm font-black text-slate-900">{formatShortMoney(d.value)}</p>
                    </div>
                  ))}
                  {deals.filter(d => d.customerId === viewC.id).length === 0 && (
                    <div className="text-center py-6 bg-slate-50 rounded-xl border border-dashed border-slate-200 text-slate-400 text-xs">
                      Chưa có giao dịch nào.
                    </div>
                  )}
                </div>
              </div>

              {/* Contact Grid */}
              <div className="grid grid-cols-2 gap-4 p-4 bg-slate-50 rounded-xl border border-slate-100">
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Người liên hệ</p>
                  <p className="text-sm font-bold text-slate-700">{viewC.contact}</p>
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Số điện thoại</p>
                  <p className="text-sm font-bold text-slate-700">{viewC.phone}</p>
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Email</p>
                  <p className="text-sm font-bold text-blue-600">{viewC.email}</p>
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Ngày tạo</p>
                  <p className="text-sm font-bold text-slate-700">{viewC.created}</p>
                </div>
              </div>

              {/* Next Action */}
              <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl flex items-center gap-4">
                <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white shrink-0 shadow-lg shadow-blue-200">
                  <Calendar size={20} />
                </div>
                <div>
                  <p className="text-xs font-bold text-blue-600 uppercase tracking-wider">Hành động tiếp theo</p>
                  <p className="text-sm font-bold text-slate-900">{viewC.nextAction || "Chưa có kế hoạch"}</p>
                  {viewC.nextDate && <p className="text-[10px] text-blue-400 font-bold mt-0.5">Hạn chót: {viewC.nextDate}</p>}
                </div>
              </div>

              {/* Deals History */}
              <div>
                <h4 className="text-sm font-black text-slate-900 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <DollarSign size={16} className="text-emerald-500" />
                  Giao dịch liên quan
                </h4>
                <div className="space-y-2">
                  {deals.filter(d => d.customerId === viewC.id).map(deal => (
                    <div key={deal.id} className="flex items-center justify-between p-3 border border-slate-100 rounded-xl hover:bg-slate-50 transition-colors">
                      <div>
                        <p className="text-sm font-bold text-slate-800">{deal.title}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase">{deal.stage}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-black text-slate-900">{formatShortMoney(deal.value)}</p>
                        <p className="text-[10px] text-slate-400">Hạn: {deal.closeDate}</p>
                      </div>
                    </div>
                  ))}
                  {deals.filter(d => d.customerId === viewC.id).length === 0 && (
                    <p className="text-xs text-slate-400 italic py-2">Chưa có giao dịch nào cho khách hàng này.</p>
                  )}
                </div>
              </div>

              {/* Timeline/Notes */}
              <div>
                <h4 className="text-sm font-black text-slate-900 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <Clock size={16} className="text-blue-500" />
                  Lịch sử tương tác
                </h4>
                <div className="relative pl-6 space-y-6 before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-100">
                  {viewC.notes?.map((note: any, idx: number) => (
                    <div key={idx} className="relative">
                      <div className="absolute -left-[23px] top-1 w-3 h-3 rounded-full bg-blue-500 border-2 border-white shadow-sm" />
                      <p className="text-[10px] font-bold text-slate-400 mb-1">{note.t}</p>
                      <div className="bg-slate-50 p-3 rounded-xl text-sm text-slate-700 leading-relaxed">
                        {note.text}
                      </div>
                    </div>
                  ))}
                  <div className="relative">
                    <div className="absolute -left-[23px] top-1 w-3 h-3 rounded-full bg-slate-200 border-2 border-white" />
                    <textarea 
                      id="new-note-text"
                      className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/10 min-h-[80px]"
                      placeholder="Thêm ghi chú mới..."
                    />
                    <div className="mt-2 flex justify-end">
                      <Button 
                        variant="primary" 
                        className="py-1.5 px-4 text-xs"
                        onClick={() => {
                          const el = document.getElementById("new-note-text") as HTMLTextAreaElement;
                          handleAddNote(viewC.id, el.value);
                          el.value = "";
                          // Update viewC local state to show the note immediately
                          setViewC({ ...viewC, notes: [{ t: new Date().toLocaleString(), text: el.value }, ...(viewC.notes || [])] });
                        }}
                      >
                        Gửi ghi chú
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Modal>
        )}
        {modal === "edit_customer" && editingCust && (
          <Modal title="Chỉnh sửa khách hàng" onClose={() => { setModal(null); setEditingCust(null); }}>
            <form onSubmit={(e) => {
              e.preventDefault();
              const name = (e.target as any).name.value;
              const contact = (e.target as any).contact.value;
              const phone = (e.target as any).phone.value;
              const email = (e.target as any).email.value;
              const source = (e.target as any).source.value;
              const industry = (e.target as any).industry.value;
              
              handleUpdateCustomer({
                ...editingCust,
                name,
                contact,
                phone,
                email,
                source,
                industry
              });
            }} className="space-y-4">
              <FormField label="Tên công ty" required>
                <Input name="name" defaultValue={editingCust.name} required />
              </FormField>
              <div className="grid grid-cols-2 gap-4">
                <FormField label="Người liên hệ" required>
                  <Input name="contact" defaultValue={editingCust.contact} required />
                </FormField>
                <FormField label="Số điện thoại" required>
                  <Input name="phone" defaultValue={editingCust.phone} required />
                </FormField>
              </div>
              <FormField label="Email">
                <Input name="email" defaultValue={editingCust.email} />
              </FormField>
              <div className="grid grid-cols-2 gap-4">
                <FormField label="Nguồn khách hàng">
                  <Select name="source" defaultValue={editingCust.source}>
                    {SOURCES.map(s => <option key={s}>{s}</option>)}
                  </Select>
                </FormField>
                <FormField label="Ngành nghề">
                  <Input name="industry" defaultValue={editingCust.industry} />
                </FormField>
              </div>
              <div className="pt-4 flex gap-3">
                <Button variant="outline" type="button" className="flex-1" onClick={() => { setModal(null); setEditingCust(null); }}>Hủy</Button>
                <Button variant="primary" type="submit" className="flex-1">Cập nhật</Button>
              </div>
            </form>
          </Modal>
        )}

        {drillDown && (
          <Modal title={drillDown.title} onClose={() => setDrillDown(null)} maxWidth="max-w-3xl">
            <div className="space-y-4">
              {drillDown.type === 'salesperson' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                  <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100">
                    <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1">Tổng doanh số</p>
                    <p className="text-xl font-black text-blue-700">{formatShortMoney(drillDown.data.reduce((s, d) => s + d.value, 0))}</p>
                  </div>
                  <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100">
                    <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-1">Giao dịch thành công</p>
                    <p className="text-xl font-black text-emerald-700">{drillDown.data.filter(d => d.stage === "Thành công").length}</p>
                  </div>
                  <div className="bg-orange-50 p-4 rounded-2xl border border-orange-100">
                    <p className="text-[10px] font-black text-orange-400 uppercase tracking-widest mb-1">Đang theo đuổi</p>
                    <p className="text-xl font-black text-orange-700">{drillDown.data.filter(d => !['Thành công', 'Thất bại'].includes(d.stage)).length}</p>
                  </div>
                </div>
              )}

              <div className="overflow-hidden border border-slate-100 rounded-2xl bg-white shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100">
                        <th className="px-4 py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Giao dịch</th>
                        <th className="px-4 py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Khách hàng</th>
                        <th className="px-4 py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Giá trị</th>
                        <th className="px-4 py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Trạng thái</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {drillDown.data.map(deal => (
                        <tr key={deal.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="px-4 py-3">
                            <p className="text-sm font-bold text-slate-900">{deal.title}</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase">{deal.closeDate}</p>
                          </td>
                          <td className="px-4 py-3">
                            <p className="text-sm font-medium text-slate-600">{custs.find(c => c.id === deal.customerId)?.name || "N/A"}</p>
                          </td>
                          <td className="px-4 py-3">
                            <p className="text-sm font-black text-slate-900">{formatShortMoney(deal.value)}</p>
                          </td>
                          <td className="px-4 py-3">
                            <Badge className={cn(
                              "text-[10px] font-black uppercase",
                              deal.stage === "Thành công" ? "bg-emerald-50 text-emerald-600 border-emerald-100" :
                              deal.stage === "Thất bại" ? "bg-rose-50 text-rose-600 border-rose-100" :
                              "bg-blue-50 text-blue-600 border-blue-100"
                            )}>
                              {deal.stage}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                      {drillDown.data.length === 0 && (
                        <tr>
                          <td colSpan={4} className="px-4 py-12 text-center text-slate-400 text-sm italic">
                            Không có dữ liệu hiển thị.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </Modal>
        )}
        {modal === "customer" && (
          <Modal title="Thêm khách hàng mới" onClose={() => setModal(null)}>
            <form onSubmit={(e) => {
              e.preventDefault();
              const name = (e.target as any).name.value;
              const contact = (e.target as any).contact.value;
              const phone = (e.target as any).phone.value;
              const email = (e.target as any).email.value;
              const source = (e.target as any).source.value;
              const industry = (e.target as any).industry.value;
              
              const newCust = {
                id: Date.now(),
                name,
                contact,
                phone,
                email: email || `${contact.toLowerCase().replace(/\s/g, '')}@example.com`,
                source,
                industry: industry || "Dịch vụ",
                created: new Date().toISOString().slice(0, 10),
                ownerId: user.id,
                notes: []
              };
              
              setCusts([...custs, newCust]);
              addLog(`Đã thêm khách hàng mới: ${name}`, "data");
              setModal(null);
            }} className="space-y-4">
              <FormField label="Tên công ty" required>
                <Input name="name" placeholder="VD: Công ty TNHH Giải pháp AI" required />
              </FormField>
              <div className="grid grid-cols-2 gap-4">
                <FormField label="Người liên hệ" required>
                  <Input name="contact" placeholder="Họ và tên" required />
                </FormField>
                <FormField label="Số điện thoại" required>
                  <Input name="phone" placeholder="090..." required />
                </FormField>
              </div>
              <FormField label="Email">
                <Input name="email" placeholder="email@example.com" />
              </FormField>
              <div className="grid grid-cols-2 gap-4">
                <FormField label="Nguồn khách hàng">
                  <Select name="source">
                    {SOURCES.map(s => <option key={s}>{s}</option>)}
                  </Select>
                </FormField>
                <FormField label="Ngành nghề">
                  <Input name="industry" placeholder="VD: Công nghệ" />
                </FormField>
              </div>
              <div className="pt-4 flex gap-3">
                <Button variant="outline" type="button" className="flex-1" onClick={() => setModal(null)}>Hủy</Button>
                <Button variant="orange" type="submit" className="flex-1">Lưu khách hàng</Button>
              </div>
            </form>
          </Modal>
        )}
        {modal === "deal" && (
          <Modal title="Thêm giao dịch mới" onClose={() => setModal(null)}>
            <form onSubmit={(e) => {
              e.preventDefault();
              const title = (e.target as any).title.value;
              const customerId = parseInt((e.target as any).customerId.value);
              const value = parseInt((e.target as any).value.value);
              const stage = (e.target as any).stage.value;
              
              const newDeal = {
                id: Date.now(),
                title,
                customerId,
                value,
                stage,
                ownerId: user.id,
                closeDate: new Date(Date.now() + 30*24*60*60*1000).toISOString().slice(0, 10)
              };
              
              setDeals([...deals, newDeal]);
              addLog(`Đã thêm giao dịch mới: ${title}`, "data");
              setModal(null);
            }} className="space-y-4">
              <FormField label="Tên giao dịch" required>
                <Input name="title" placeholder="VD: Gói dịch vụ Cloud" required />
              </FormField>
              <FormField label="Khách hàng" required>
                <Select name="customerId">
                  {custs.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </Select>
              </FormField>
              <div className="grid grid-cols-2 gap-4">
                <FormField label="Giá trị (VNĐ)" required>
                  <Input name="value" type="number" placeholder="10000000" required />
                </FormField>
                <FormField label="Giai đoạn">
                  <Select name="stage">
                    {STAGES.map(s => <option key={s}>{s}</option>)}
                  </Select>
                </FormField>
              </div>
              <div className="pt-4 flex gap-3">
                <Button variant="outline" type="button" className="flex-1" onClick={() => setModal(null)}>Hủy</Button>
                <Button variant="orange" type="submit" className="flex-1">Lưu giao dịch</Button>
              </div>
            </form>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}
