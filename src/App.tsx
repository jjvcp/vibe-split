import { useState, useEffect, useMemo, useRef, FormEvent } from "react";
import { 
  Receipt, 
  Plus, 
  Trash2, 
  RotateCcw, 
  UserPlus, 
  Users, 
  Sparkles, 
  Check, 
  Copy, 
  Share2, 
  Moon, 
  Sun, 
  HelpCircle, 
  Calculator, 
  Hash, 
  TrendingUp, 
  Percent,
  CheckSquare,
  Square,
  CheckCircle2,
  AlertTriangle,
  ChevronDown,
  Download,
  FileSpreadsheet
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Person, Item, TaxConfig, BillSummary } from "./types";
import { calculateBill, formatCurrency } from "./utils/calculations";
import { PRESETS } from "./presets";

export default function App() {
  // Theme & Currency configuration
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      const savedTheme = localStorage.getItem("vibe-split-theme");
      return savedTheme === "dark";
    }
    return false;
  });
  
  const [currency, setCurrency] = useState<string>(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("vibe-split-currency") || "₹";
    }
    return "₹";
  });

  // Load from local storage or fallback to Pizza Night Preset so the board is pre-populated
  const [people, setPeople] = useState<Person[]>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("vibe-split-people");
      if (saved) {
        try { return JSON.parse(saved); } catch (e) { /* fallback */ }
      }
    }
    return [...PRESETS[0].people];
  });

  const [items, setItems] = useState<Item[]>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("vibe-split-items");
      if (saved) {
        try { return JSON.parse(saved); } catch (e) { /* fallback */ }
      }
    }
    return [...PRESETS[0].items];
  });

  const [taxConfig, setTaxConfig] = useState<TaxConfig>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("vibe-split-tax");
      if (saved) {
        try { return JSON.parse(saved); } catch (e) { /* fallback */ }
      }
    }
    return { ...PRESETS[0].taxConfig };
  });

  // Auxiliary States
  const [newPersonName, setNewPersonName] = useState("");
  const [editingPersonId, setEditingPersonId] = useState<string | null>(null);
  const [editingPersonName, setEditingPersonName] = useState("");
  const [copiedPersonId, setCopiedPersonId] = useState<string | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);
  const [showConfirmReset, setShowConfirmReset] = useState(false);

  // New location, date and old meetups state
  const [location, setLocation] = useState<string>(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("vibe-split-location") || "The Pizza Heaven Cafe";
    }
    return "The Pizza Heaven Cafe";
  });

  const [meetupDate, setMeetupDate] = useState<string>(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("vibe-split-date") || new Date().toISOString().split('T')[0];
    }
    return new Date().toISOString().split('T')[0];
  });

  interface OldMeetup {
    id: string;
    location: string;
    date: string;
    grandTotal: number;
    currency: string;
    participants: { name: string; totalOwed: number }[];
  }

  const [oldMeetups, setOldMeetups] = useState<OldMeetup[]>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("vibe-split-old-meetups");
      if (saved) {
        try { return JSON.parse(saved); } catch (e) { /* fallback */ }
      }
    }
    return [
      {
        id: "m-1",
        location: "Truffles Coffee Cafe, Indiranagar",
        date: "2026-05-15",
        grandTotal: 1540,
        currency: "₹",
        participants: [
          { name: "Alice", totalOwed: 420 },
          { name: "Bob", totalOwed: 380 },
          { name: "Charlie", totalOwed: 440 },
          { name: "Diana", totalOwed: 300 }
        ]
      },
      {
        id: "m-2",
        location: "Toit Brewpub, Bangalore",
        date: "2026-05-10",
        grandTotal: 3120,
        currency: "₹",
        participants: [
          { name: "Alice", totalOwed: 1020 },
          { name: "Bob", totalOwed: 1100 },
          { name: "Charlie", totalOwed: 1000 }
        ]
      }
    ];
  });

  // Sync state to LocalStorage
  useEffect(() => {
    localStorage.setItem("vibe-split-people", JSON.stringify(people));
  }, [people]);

  useEffect(() => {
    localStorage.setItem("vibe-split-items", JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    localStorage.setItem("vibe-split-tax", JSON.stringify(taxConfig));
  }, [taxConfig]);

  useEffect(() => {
    localStorage.setItem("vibe-split-currency", currency);
  }, [currency]);

  useEffect(() => {
    localStorage.setItem("vibe-split-location", location);
  }, [location]);

  useEffect(() => {
    localStorage.setItem("vibe-split-date", meetupDate);
  }, [meetupDate]);

  useEffect(() => {
    localStorage.setItem("vibe-split-old-meetups", JSON.stringify(oldMeetups));
  }, [oldMeetups]);

  const handleSaveToOldMeetups = () => {
    if (people.length === 0 || items.length === 0) {
      alert("Please add some participants and item rows before saving the meetup!");
      return;
    }
    const newMeetup: OldMeetup = {
      id: `meetup-${Date.now()}`,
      location: location.trim() || "Local Cafe",
      date: meetupDate,
      grandTotal: summary.grandTotal,
      currency: currency,
      participants: summary.personSummaries.map(ps => ({
        name: ps.name,
        totalOwed: ps.totalOwed
      }))
    };
    setOldMeetups(prev => [newMeetup, ...prev]);
    alert("Meetup saved successfully to your Old Meetups history!");
  };

  const handleDeleteOldMeetup = (id: string) => {
    setOldMeetups(prev => prev.filter(m => m.id !== id));
  };

  useEffect(() => {
    localStorage.setItem("vibe-split-theme", isDarkMode ? "dark" : "light");
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDarkMode]);

  // Solver Calculations
  const summary: BillSummary = useMemo(() => {
    return calculateBill(people, items, taxConfig);
  }, [people, items, taxConfig]);

  // People Actions
  const handleAddPerson = (e?: FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = newPersonName.trim();
    if (!trimmed) return;

    // Check if name already exists
    if (people.some(p => p.name.toLowerCase() === trimmed.toLowerCase())) {
      alert("This name is already added! Please use a unique identifier or nickname.");
      return;
    }

    const newId = `p-${Date.now()}`;
    const newPerson: Person = {
      id: newId,
      name: trimmed
    };

    setPeople(prev => [...prev, newPerson]);
    
    // Auto-share existing items with the new person to be friendly (optional, let's auto-share or leave unshared)
    // Here we'll leave existing items unshared, but let users check them easily.
    setNewPersonName("");
  };

  const startEditingPerson = (p: Person) => {
    setEditingPersonId(p.id);
    setEditingPersonName(p.name);
  };

  const handleSavePersonName = (id: string) => {
    const trimmed = editingPersonName.trim();
    if (!trimmed) {
      setEditingPersonId(null);
      return;
    }
    setPeople(prev => prev.map(p => p.id === id ? { ...p, name: trimmed } : p));
    setEditingPersonId(null);
  };

  const handleDeletePerson = (id: string) => {
    setPeople(prev => prev.filter(p => p.id !== id));
    // Clean up items sharedWith array
    setItems(prev => prev.map(item => ({
      ...item,
      sharedWith: item.sharedWith.filter(pid => pid !== id)
    })));
  };

  // Item Actions
  const handleAddItem = () => {
    const newId = `i-${Date.now()}`;
    const newItem: Item = {
      id: newId,
      name: ``,
      price: 0,
      quantity: 1,
      // Default share with everyone who is added
      sharedWith: people.map(p => p.id)
    };
    setItems(prev => [...prev, newItem]);
  };

  const handleUpdateItem = (id: string, field: keyof Item, value: any) => {
    setItems(prev => prev.map(item => {
      if (item.id === id) {
        return { ...item, [field]: value };
      }
      return item;
    }));
  };

  const handleDeleteItem = (id: string) => {
    setItems(prev => prev.filter(item => item.id !== id));
  };

  const handleToggleShare = (itemId: string, personId: string) => {
    setItems(prev => prev.map(item => {
      if (item.id === itemId) {
        const isShared = item.sharedWith.includes(personId);
        const newSharedWith = isShared
          ? item.sharedWith.filter(id => id !== personId)
          : [...item.sharedWith, personId];
        return { ...item, sharedWith: newSharedWith };
      }
      return item;
    }));
  };

  const handleToggleAllRow = (itemId: string) => {
    setItems(prev => prev.map(item => {
      if (item.id === itemId) {
        const allChecked = people.every(p => item.sharedWith.includes(p.id));
        return {
          ...item,
          sharedWith: allChecked ? [] : people.map(p => p.id)
        };
      }
      return item;
    }));
  };

  // Toggle checks for a specific participant across ALL items on the bill
  const handleToggleAllPerson = (personId: string) => {
    // Determine if person is already shared in everything
    const isSharedInAll = items.every(item => item.sharedWith.includes(personId));
    setItems(prev => prev.map(item => {
      const alreadyChecked = item.sharedWith.includes(personId);
      if (isSharedInAll) {
        // remove them from everything
        return { ...item, sharedWith: item.sharedWith.filter(id => id !== personId) };
      } else {
        // add if not already checked
        return {
          ...item,
          sharedWith: alreadyChecked ? item.sharedWith : [...item.sharedWith, personId]
        };
      }
    }));
  };

  // Preset loading
  const handleLoadPreset = (preset: typeof PRESETS[0]) => {
    setPeople([...preset.people]);
    setItems([...preset.items]);
    setTaxConfig({ ...preset.taxConfig });
    setEditingPersonId(null);
  };

  // Board wipe
  const handleWipeBoard = () => {
    setPeople([]);
    setItems([]);
    setTaxConfig({
      serviceChargePercent: 0,
      cgstPercent: 0,
      sgstPercent: 0
    });
    setEditingPersonId(null);
    setShowConfirmReset(false);
  };

  // Share Splits Creator
  const generateTextMessage = (personId?: string): string => {
    let text = `💸 *Vibe Split - Bill Summary* 💸\n`;
    text += `=========================\n\n`;

    if (personId) {
      // Single person breakdown
      const personSummary = summary.personSummaries.find(ps => ps.personId === personId);
      if (!personSummary) return "";
      
      text += `👤 *Owed by ${personSummary.name}: ${formatCurrency(personSummary.totalOwed, currency)}*\n\n`;
      text += `🍽️ *Dish Splits Eaten:*\n`;
      
      if (personSummary.itemsEaten.length === 0) {
        text += `• None selected\n`;
      } else {
        personSummary.itemsEaten.forEach(ie => {
          const rowTotalStr = formatCurrency(ie.itemPrice * ie.itemQty, currency);
          const shareStr = formatCurrency(ie.individualShare, currency);
          text += `• ${ie.itemName} (${ie.itemQty}x @ ${formatCurrency(ie.itemPrice, currency)} = ${rowTotalStr})\n`;
          text += `  _Split with ${ie.shareCount} people_ → *${shareStr}*\n`;
        });
      }
      text += `\n🏷️ *Equal Tax Share:* ${formatCurrency(personSummary.taxShare, currency)}\n`;
      text += `-------------------------\n`;
      text += `*Final Amount Due:* ${formatCurrency(personSummary.totalOwed, currency)}\n`;
    } else {
      // General overview
      text += `📊 *Total Grand Summary*\n\n`;
      text += `🍔 Food Subtotal: ${formatCurrency(summary.foodSubtotal, currency)}\n`;
      text += `⚡ Service Charge (${taxConfig.serviceChargePercent}%): ${formatCurrency(summary.serviceChargeAmount, currency)}\n`;
      text += `🏛️ CGST (${taxConfig.cgstPercent}%): ${formatCurrency(summary.cgstAmount, currency)}\n`;
      text += `🏛️ SGST (${taxConfig.sgstPercent}%): ${formatCurrency(summary.sgstAmount, currency)}\n`;
      text += `-------------------------\n`;
      text += `🔥 *Grand Total:* ${formatCurrency(summary.grandTotal, currency)}\n\n`;
      text += `👥 *Who owes what:* (Taxes split equally among ${people.length} members)\n`;

      summary.personSummaries.forEach(ps => {
        text += `• *${ps.name}*: ${formatCurrency(ps.totalOwed, currency)}\n`;
        text += `  _(${formatCurrency(ps.itemSubtotal, currency)} items + ${formatCurrency(ps.taxShare, currency)} tax)_\n`;
      });
    }

    text += `\n_Generated instantly with Vibe Split_ 🚀`;
    return text;
  };

  const handleCopyToClipboard = (personId?: string) => {
    const text = generateTextMessage(personId);
    navigator.clipboard.writeText(text).then(() => {
      if (personId) {
        setCopiedPersonId(personId);
        setTimeout(() => setCopiedPersonId(null), 2000);
      } else {
        setCopiedAll(true);
        setTimeout(() => setCopiedAll(false), 2000);
      }
    });
  };

  const handleShareToWhatsApp = (personId?: string) => {
    const text = encodeURIComponent(generateTextMessage(personId));
    window.open(`https://api.whatsapp.com/send?text=${text}`, "_blank");
  };

  const handleDownloadSpreadsheet = () => {
    const escapeCsv = (str: string) => {
      const s = str === null || str === undefined ? "" : String(str);
      // Clean quotes by replacing " with "" and surround with double quotes if there are commas, newlines, or quotes
      if (/[",\n\r]/.test(s)) {
        return `"${s.replace(/"/g, '""')}"`;
      }
      return `"${s}"`; // Always surround in quotes for uniformity in columns
    };

    const csvRows: string[] = [];

    // Header Metadata
    csvRows.push("--- GROUP SPLIT MEETUP DETAILS ---");
    csvRows.push(`"Key","Value"`);
    csvRows.push(`"Meetup Date",${escapeCsv(meetupDate)}`);
    csvRows.push(`"Location / Place",${escapeCsv(location)}`);
    csvRows.push(`"Grand Total Owed",${escapeCsv(formatCurrency(summary.grandTotal, "₹"))}`);
    csvRows.push(`"Food Subtotal",${escapeCsv(formatCurrency(summary.foodSubtotal, "₹"))}`);
    csvRows.push(`"Global Surcharges (Taxes + service charge)",${escapeCsv(formatCurrency(summary.totalTaxesAndFees, "₹"))}`);
    csvRows.push(`"Currency Used","INR (₹)"`);
    csvRows.push(""); // Empty line

    // Section 2: WHAT WAS THE SPLIT (Itemized Ledger)
    csvRows.push("--- WHAT WAS THE SPLIT (ITEMIZED DIRECT SHARE DETAILS) ---");
    csvRows.push('"Food Item Name","Unit Price","Qty","Total Raw Price","Sharers Count","Sharers List","Per Person Share"');
    
    items.forEach(item => {
      const itemTotal = item.price * item.quantity;
      const sharersList = item.sharedWith.map(pid => {
        const p = people.find(person => person.id === pid);
        return p ? p.name : "";
      }).filter(Boolean).join(", ");
      
      const shareCount = item.sharedWith.length;
      const individualShare = shareCount > 0 ? itemTotal / shareCount : 0;
      
      csvRows.push([
        escapeCsv(item.name || "Unnamed Dish"),
        escapeCsv(formatCurrency(item.price, "₹")),
        escapeCsv(String(item.quantity)),
        escapeCsv(formatCurrency(itemTotal, "₹")),
        escapeCsv(String(shareCount)),
        escapeCsv(sharersList || "No one"),
        escapeCsv(formatCurrency(individualShare, "₹"))
      ].join(","));
    });
    csvRows.push(""); // Empty line

    // Section 3: WHO OWES HOW MUCH (Final Totals per person)
    csvRows.push("--- WHO OWES HOW MUCH (PARTICIPANT FINAL BILL TICKET) ---");
    csvRows.push('"Participant Name","Shared Items Subtotal","Equally Split Fees/Taxes","Grand Total Owed"');
    
    summary.personSummaries.forEach(ps => {
      csvRows.push([
        escapeCsv(ps.name),
        escapeCsv(formatCurrency(ps.itemSubtotal, "₹")),
        escapeCsv(formatCurrency(ps.taxShare, "₹")),
        escapeCsv(formatCurrency(ps.totalOwed, "₹"))
      ].join(","));
    });
    csvRows.push(""); // Empty line

    // Section 4: WHO ATE WHAT (Dish splits itemization per person)
    csvRows.push("--- WHO ATE WHAT DETAILS (ITEMIZED INDIVIDUAL SPLITS) ---");
    csvRows.push('"Participant Name","Food Dish Eaten / Shared","Calculated share contribution"');
    
    summary.personSummaries.forEach(ps => {
      if (ps.itemsEaten.length === 0) {
        csvRows.push([
          escapeCsv(ps.name),
          escapeCsv("None - No items selected"),
          escapeCsv("Paying only equal global tax share")
        ].join(","));
      } else {
        ps.itemsEaten.forEach((ie, idx) => {
          const detailStr = `${ie.itemName} (${ie.itemQty}x @ ₹${ie.itemPrice})`;
          const calcStr = `₹${ie.individualShare.toFixed(2)} (shared 1/${ie.shareCount})`;
          csvRows.push([
            escapeCsv(idx === 0 ? ps.name : ""),
            escapeCsv(detailStr),
            escapeCsv(calcStr)
          ].join(","));
        });
      }
    });

    // Merge into single file and download via Blob
    // \uFEFF prepended for Excel CSV Unicode support
    const csvContent = "\uFEFF" + csvRows.join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    
    const token = document.createElement("a");
    token.setAttribute("href", url);
    const sanitizedPlace = location.trim().replace(/[^a-z0-9]/gi, "_").toLowerCase();
    token.setAttribute("download", `vibe_split_${sanitizedPlace || "invoice"}_${meetupDate}.csv`);
    token.style.visibility = "hidden";
    document.body.appendChild(token);
    token.click();
    document.body.removeChild(token);
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${isDarkMode ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-900"}`}>
      {/* Dynamic Ambient Background Highlights */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Primary Sticky Header */}
      <header className={`sticky top-0 z-50 border-b backdrop-blur-md transition-colors ${isDarkMode ? "bg-slate-900/80 border-slate-800" : "bg-white/80 border-slate-200"}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-500 text-white shadow-md shadow-emerald-500/20`}>
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display font-extrabold text-xl tracking-tight bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 bg-clip-text text-transparent">
                Vibe Split
              </h1>
              <p className="text-[10px] font-medium text-slate-400 font-mono tracking-wider uppercase">
                Dynamic Itemized Bill Solver
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Dark & Light Toggle */}
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className={`p-2 rounded-lg border bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all ${isDarkMode ? "border-slate-700 text-amber-400" : "border-slate-200 text-slate-500"}`}
              title="Toggle Theme"
            >
              {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Body Layout Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 relative">
        {/* Location & Date Editor Bar (Replaces Quick Setup Presets) */}
        <div className={`mb-6 p-4 rounded-xl border flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 ${isDarkMode ? "bg-slate-900/60 border-slate-800" : "bg-white border-slate-200"} shadow-sm`}>
          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Location input */}
            <div className="flex flex-col gap-1.5 text-left">
              <label htmlFor="meetup_location" className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider font-mono">Location</label>
              <input
                id="meetup_location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="E.g. Indranagar Sourdough Pizza"
                className={`px-3 py-2 text-sm font-semibold rounded-xl border outline-hidden transition-all duration-200 ${
                  isDarkMode 
                    ? "bg-slate-950 border-slate-800 text-slate-100 placeholder-slate-500 focus:border-emerald-500/60" 
                    : "bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400 focus:border-emerald-400"
                }`}
              />
            </div>

            {/* Date input */}
            <div className="flex flex-col gap-1.5 text-left">
              <label htmlFor="meetup_date" className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider font-mono">Meetup Date</label>
              <input
                id="meetup_date"
                type="date"
                value={meetupDate}
                onChange={(e) => setMeetupDate(e.target.value)}
                className={`px-3 py-2 text-sm font-mono rounded-xl border outline-hidden transition-all duration-200 ${
                  isDarkMode 
                    ? "bg-slate-950 border-slate-800 text-slate-100 focus:border-emerald-500/60" 
                    : "bg-slate-50 border-slate-200 text-slate-900 focus:border-emerald-400"
                }`}
              />
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-end justify-start md:justify-end gap-2.5 pt-4 md:pt-0">
            <button
              onClick={handleSaveToOldMeetups}
              className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl flex items-center gap-1.5 cursor-pointer shadow-md shadow-emerald-500/10 active:scale-95 transition-all h-10 self-end"
            >
              <Plus className="w-4 h-4" />
              Save Meetup
            </button>
            <button
              onClick={() => setShowConfirmReset(true)}
              className="px-4 py-2 rounded-xl border border-rose-200 dark:border-rose-950/50 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-xs font-bold flex items-center justify-center gap-1.5 transition-all h-10 self-end"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset All
            </button>
          </div>
        </div>

        {/* Global Reset Dialog Overlay */}
        {showConfirmReset && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <div className={`w-full max-w-sm p-6 rounded-2xl border ${isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"} shadow-xl`}>
              <div className="flex items-center gap-3 text-amber-500 mb-3">
                <AlertTriangle className="w-6 h-6" />
                <h3 className="font-display font-bold text-lg">Wipe Bill Workspace?</h3>
              </div>
              <p className="text-slate-500 dark:text-slate-400 text-sm mb-5 leading-relaxed">
                This action is permanent and will completely clear all items, pricing values, taxes, and people names.
              </p>
              <div className="flex gap-2.5 justify-end">
                <button
                  onClick={() => setShowConfirmReset(false)}
                  className={`px-4 py-2 text-sm font-semibold rounded-lg ${isDarkMode ? "bg-slate-800 hover:bg-slate-700 text-slate-300" : "bg-slate-100 hover:bg-slate-200 text-slate-700"}`}
                >
                  Cancel
                </button>
                <button
                  onClick={handleWipeBoard}
                  className="px-4 py-2 text-sm font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg shadow-md shadow-rose-600/10"
                >
                  Wipe Board
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Dual Column Structure: Left: Parameters, Right: Split Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* LEFT 4 COLUMNS: Taxes & Old Meetups Snapshots */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            
            {/* CARD: Taxes and Global Surcharges */}
            <section className={`p-5 rounded-2xl border shadow-xs ${isDarkMode ? "bg-slate-900/40 border-slate-800/80" : "bg-white border-slate-200"}`}>
              <div className="flex items-center gap-2 mb-4">
                <span className={`p-1.5 rounded-lg ${isDarkMode ? "bg-violet-950/40 text-violet-400" : "bg-violet-50 text-violet-600"}`}>
                  <Percent className="w-4.5 h-4.5" />
                </span>
                <h2 className="font-display font-bold text-base">Global Taxes & Surcharges</h2>
              </div>

              <div className="grid grid-cols-1 gap-3.5">
                {/* Service Charge */}
                <div>
                  <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                    <label htmlFor="sc_pct">Service Charge (%)</label>
                    <span className="font-mono text-xs text-slate-400">{taxConfig.serviceChargePercent}%</span>
                  </div>
                  <div className="relative">
                    <input
                      id="sc_pct"
                      type="number"
                      step="0.5"
                      min="0"
                      max="100"
                      value={taxConfig.serviceChargePercent === 0 ? "" : taxConfig.serviceChargePercent}
                      placeholder="0"
                      onChange={(e) => {
                        const val = parseFloat(e.target.value) || 0;
                        setTaxConfig(prev => ({ ...prev, serviceChargePercent: Math.max(0, val) }));
                      }}
                      className={`w-full px-3 py-1.5 pr-8 text-sm font-mono rounded-xl border outline-hidden transition-all ${
                        isDarkMode ? "bg-slate-950 border-slate-800 focus:border-violet-500/50" : "bg-slate-50 border-slate-200 focus:border-violet-400"
                      }`}
                    />
                    <span className="absolute right-3 top-1.5 text-xs text-slate-400 font-bold font-mono">%</span>
                  </div>
                </div>

                {/* CGST */}
                <div>
                  <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                    <label htmlFor="cgst_pct">CGST (%)</label>
                    <span className="font-mono text-xs text-slate-400">{taxConfig.cgstPercent}%</span>
                  </div>
                  <div className="relative">
                    <input
                      id="cgst_pct"
                      type="number"
                      step="0.1"
                      min="0"
                      max="100"
                      value={taxConfig.cgstPercent === 0 ? "" : taxConfig.cgstPercent}
                      placeholder="0"
                      onChange={(e) => {
                        const val = parseFloat(e.target.value) || 0;
                        setTaxConfig(prev => ({ ...prev, cgstPercent: Math.max(0, val) }));
                      }}
                      className={`w-full px-3 py-1.5 pr-8 text-sm font-mono rounded-xl border outline-hidden transition-all ${
                        isDarkMode ? "bg-slate-950 border-slate-800 focus:border-violet-500/50" : "bg-slate-50 border-slate-200 focus:border-violet-400"
                      }`}
                    />
                    <span className="absolute right-3 top-1.5 text-xs text-slate-400 font-bold font-mono">%</span>
                  </div>
                </div>

                {/* SGST */}
                <div>
                  <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                    <label htmlFor="sgst_pct">SGST (%)</label>
                    <span className="font-mono text-xs text-slate-400">{taxConfig.sgstPercent}%</span>
                  </div>
                  <div className="relative">
                    <input
                      id="sgst_pct"
                      type="number"
                      step="0.1"
                      min="0"
                      max="100"
                      value={taxConfig.sgstPercent === 0 ? "" : taxConfig.sgstPercent}
                      placeholder="0"
                      onChange={(e) => {
                        const val = parseFloat(e.target.value) || 0;
                        setTaxConfig(prev => ({ ...prev, sgstPercent: Math.max(0, val) }));
                      }}
                      className={`w-full px-3 py-1.5 pr-8 text-sm font-mono rounded-xl border outline-hidden transition-all ${
                        isDarkMode ? "bg-slate-950 border-slate-800 focus:border-violet-500/50" : "bg-slate-50 border-slate-200 focus:border-violet-400"
                      }`}
                    />
                    <span className="absolute right-3 top-1.5 text-xs text-slate-400 font-bold font-mono">%</span>
                  </div>
                </div>
              </div>

              {/* Fast Surcharges presets */}
              <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800">
                <span className="block text-[10px] font-bold uppercase text-slate-400 tracking-wider mb-2">Preset Tax Slabs</span>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setTaxConfig({ serviceChargePercent: 5, cgstPercent: 2.5, sgstPercent: 2.5 })}
                    className={`px-2 py-1 text-[11px] font-semibold rounded-lg border transition-all ${
                      isDarkMode ? "border-slate-800 hover:bg-slate-800 text-slate-300" : "border-slate-200 hover:bg-slate-100 text-slate-600"
                    }`}
                  >
                    5% SC + 5% GST
                  </button>
                  <button
                    type="button"
                    onClick={() => setTaxConfig({ serviceChargePercent: 10, cgstPercent: 9, sgstPercent: 9 })}
                    className={`px-2 py-1 text-[11px] font-semibold rounded-lg border transition-all ${
                      isDarkMode ? "border-slate-800 hover:bg-slate-800 text-slate-300" : "border-slate-200 hover:bg-slate-100 text-slate-600"
                    }`}
                  >
                    10% SC + 18% GST
                  </button>
                  <button
                    type="button"
                    onClick={() => setTaxConfig({ serviceChargePercent: 0, cgstPercent: 0, sgstPercent: 0 })}
                    className={`px-2 py-1 text-[11px] font-semibold rounded-lg border border-slate-200 hover:bg-slate-100 dark:border-slate-800 dark:hover:bg-slate-800 transition-all text-slate-500`}
                  >
                    Zero Taxes
                  </button>
                </div>
              </div>
            </section>

            {/* CARD: Old Meetups Historical Snapshot */}
            <section className={`p-5 rounded-2xl border shadow-xs ${isDarkMode ? "bg-slate-900/40 border-slate-800/80" : "bg-white border-slate-200"}`}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <span className={`p-1.5 rounded-lg ${isDarkMode ? "bg-amber-950/40 text-amber-400" : "bg-amber-50 text-amber-600"}`}>
                    <TrendingUp className="w-4.5 h-4.5" />
                  </span>
                  <h2 className="font-display font-bold text-base">Old Meetups Snapshot</h2>
                </div>
              </div>

              <div className="flex flex-col gap-3 max-h-[380px] overflow-y-auto pr-1">
                {oldMeetups.map((m) => (
                  <div 
                    key={m.id}
                    className={`p-3 rounded-xl border text-xs text-left transition-all ${
                      isDarkMode 
                        ? "border-slate-800 bg-slate-950/40 hover:bg-slate-950" 
                        : "border-slate-100 bg-slate-50 hover:bg-slate-100"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="truncate">
                        <h4 className="font-bold text-slate-800 dark:text-slate-100 truncate">{m.location}</h4>
                        <span className="text-[10px] text-slate-400 font-mono">{m.date}</span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="font-bold font-mono text-emerald-600 dark:text-emerald-400">
                          {formatCurrency(m.grandTotal, m.currency)}
                        </span>
                        <button
                          onClick={() => handleDeleteOldMeetup(m.id)}
                          className="p-1 text-slate-400 hover:text-rose-600 rounded-md transition-all cursor-pointer"
                          title="Delete this historical snapshot"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="border-t border-slate-200/50 dark:border-slate-800/50 pt-1.5 mt-1 text-[11px] text-slate-500">
                      <span className="block text-[8px] font-bold uppercase tracking-wider text-slate-400 mb-1">Split Snapshot</span>
                      <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 font-mono">
                        {m.participants.map((p, idx) => (
                          <div key={idx} className="flex justify-between hover:text-slate-700 dark:hover:text-slate-300">
                            <span className="truncate max-w-[70px] font-sans">{p.name}:</span>
                            <span>{m.currency}{p.totalOwed.toFixed(0)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}

                {oldMeetups.length === 0 && (
                  <div className="text-center py-6 text-slate-400 dark:text-slate-500 text-xs">
                    No historical meetups recorded.<br />Fill the bill and click **Save Meetup** above to load snaps!
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* RIGHT 8 COLUMNS: Interactive Bill Ledger Table */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            
            <section className={`rounded-2xl border shadow-xs overflow-hidden ${isDarkMode ? "bg-slate-900/40 border-slate-800/80" : "bg-white border-slate-200"}`}>
              <div className="p-5 border-b border-slate-200/65 dark:border-slate-850 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <span className={`p-1.5 rounded-lg ${isDarkMode ? "bg-emerald-950/40 text-emerald-400" : "bg-emerald-50 text-emerald-600"}`}>
                    <Calculator className="w-4.5 h-4.5" />
                  </span>
                  <div className="text-left">
                    <h2 className="font-display font-bold text-base">Receipt Ledger Editor</h2>
                    <p className="text-[11px] text-slate-500">Double click participant column headings or delete using trash icons.</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {/* Inline Participant Adding */}
                  <form onSubmit={handleAddPerson} className="flex gap-1.5">
                    <input
                      type="text"
                      placeholder="Add person..."
                      value={newPersonName}
                      onChange={(e) => setNewPersonName(e.target.value)}
                      className={`px-3 py-1.5 text-xs rounded-xl border outline-hidden transition-all duration-200 w-32 md:w-40 ${
                        isDarkMode 
                          ? "bg-slate-950 border-slate-800 text-slate-100 placeholder-slate-600 focus:border-emerald-500/60" 
                          : "bg-slate-50 border-slate-250 text-slate-900 placeholder-slate-400 focus:border-emerald-400"
                      }`}
                    />
                    <button
                      type="submit"
                      className="px-2.5 py-1.5 text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl font-bold transition-all text-xs flex items-center justify-center cursor-pointer active:scale-95"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                    </button>
                  </form>
                </div>
              </div>

              {/* Interactive Table Container with Overflows */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse table-fixed">
                  <thead>
                    <tr className={`border-b text-[10px] font-bold tracking-wider uppercase ${isDarkMode ? "bg-slate-950/20 border-slate-850 text-slate-400" : "bg-slate-50/50 border-slate-150 text-slate-500"}`}>
                      {/* Fixed widths for items edit attributes */}
                      <th className="px-4 py-3 min-w-[190px] w-[200px] sticky left-0 z-20 shadow-[1px_0_0_0_rgba(226,232,240,0.8)] dark:shadow-[1px_0_0_0_rgba(51,65,85,0.4)] bg-slate-50 dark:bg-slate-900">
                        Item Details
                      </th>
                      <th className="px-4 py-3 w-[100px]">Price ({currency})</th>
                      <th className="px-4 py-3 w-[80px]">Qty</th>
                      <th className="px-4 py-3 w-[100px] text-right">Total ({currency})</th>
                      <th className="px-4 py-3 w-[80px] text-center">Shares</th>
                      
                      {/* Participant Dynamic Columns */}
                      {people.map(p => {
                        const isEditing = editingPersonId === p.id;
                        return (
                          <th key={p.id} className="px-2 py-3 w-[120px] text-center text-[10px] font-bold text-slate-700 dark:text-slate-300 relative" title="Rename or remove participant">
                            <div className="flex flex-col items-center justify-center gap-1.5">
                              {isEditing ? (
                                <div className="flex items-center gap-1">
                                  <input
                                    type="text"
                                    value={editingPersonName}
                                    onChange={(e) => setEditingPersonName(e.target.value)}
                                    className={`px-1.5 py-0.5 text-[10px] rounded-md border text-center outline-hidden ${
                                      isDarkMode ? "bg-slate-950 border-slate-700 text-white" : "bg-white border-slate-300 text-slate-900"
                                    } w-18`}
                                    autoFocus
                                    onKeyDown={(e) => {
                                      if (e.key === "Enter") handleSavePersonName(p.id);
                                      if (e.key === "Escape") setEditingPersonId(null);
                                    }}
                                    onBlur={() => handleSavePersonName(p.id)}
                                  />
                                </div>
                              ) : (
                                <div className="flex items-center justify-center gap-1 w-full max-w-[110px]">
                                  <span 
                                    onClick={() => startEditingPerson(p)}
                                    className="truncate max-w-[70px] block cursor-pointer hover:underline bg-slate-150 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 px-1.5 py-0.5 rounded-sm"
                                    title="Click to rename"
                                  >
                                    {p.name}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => handleDeletePerson(p.id)}
                                    className="p-0.5 text-slate-400 hover:text-rose-500 shrink-0 cursor-pointer transition-all"
                                    title={`Delete ${p.name}`}
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                </div>
                              )}
                            </div>
                          </th>
                        );
                      })}
                      
                      <th className="px-4 py-3 w-[50px] text-center"></th>
                    </tr>
                  </thead>
                  
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {items.map((item) => {
                      const itemTotal = item.price * item.quantity;
                      const hasShares = item.sharedWith.length > 0;
                      return (
                        <tr 
                          key={item.id} 
                          className={`hover:bg-slate-50/30 dark:hover:bg-slate-800/10 transition-colors ${
                            !hasShares ? "bg-amber-500/5 border-l-2 border-l-amber-500" : ""
                          }`}
                        >
                          {/* Item Name (Sticky on Left so spreadsheets work) */}
                          <td className="p-3 sticky left-0 z-15 bg-white dark:bg-slate-900 border-r border-slate-200/50 dark:border-slate-800/50 shadow-[1px_0_0_0_rgba(226,232,240,0.8)] dark:shadow-[1px_0_0_0_rgba(51,65,85,0.4)]">
                            <div className="flex flex-col gap-1">
                              <input
                                type="text"
                                placeholder="E.g. Loaded Garlic Bread"
                                value={item.name}
                                onChange={(e) => handleUpdateItem(item.id, "name", e.target.value)}
                                className={`w-full px-2 py-1 text-xs font-semibold rounded-md border outline-hidden focus:border-emerald-500/50 ${
                                  isDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-50 border-slate-200 text-slate-800"
                                }`}
                              />
                              {!hasShares && (
                                <span className="text-[9px] font-medium text-amber-500 flex items-center gap-0.5 mt-0.5">
                                  <AlertTriangle className="w-2.5 h-2.5" /> No sharers matched
                                </span>
                              )}
                            </div>
                          </td>

                          {/* Price input */}
                          <td className="p-3">
                            <input
                              type="number"
                              min="0"
                              step="any"
                              placeholder="0.00"
                              value={item.price === 0 ? "" : item.price}
                              onChange={(e) => {
                                const val = parseFloat(e.target.value) || 0;
                                handleUpdateItem(item.id, "price", Math.max(0, val));
                              }}
                              className={`w-full px-2 py-1 text-xs font-mono rounded-md border text-left outline-hidden focus:border-emerald-500/50 ${
                                isDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-50 border-slate-200 text-slate-800"
                              }`}
                            />
                          </td>

                          {/* Qty input */}
                          <td className="p-3">
                            <input
                              type="number"
                              min="1"
                              step="1"
                              placeholder="1"
                              value={item.quantity}
                              onChange={(e) => {
                                const val = parseInt(e.target.value, 10) || 1;
                                handleUpdateItem(item.id, "quantity", Math.max(1, val));
                              }}
                              className={`w-full px-2 py-1 text-xs font-mono rounded-md border text-center outline-hidden focus:border-emerald-500/50 ${
                                isDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-50 border-slate-200 text-slate-800"
                              }`}
                            />
                          </td>

                          {/* Computed Row total */}
                          <td className="p-3 text-right font-mono text-xs font-bold text-slate-700 dark:text-slate-300">
                            {formatCurrency(itemTotal, currency)}
                          </td>

                          {/* Checked sharing length */}
                          <td className="p-3 text-center">
                            <button
                              type="button"
                              onClick={() => handleToggleAllRow(item.id)}
                              className={`w-full  py-0.5 text-[11px] font-mono font-bold rounded-md hover:underline cursor-pointer ${
                                hasShares 
                                  ? "bg-emerald-50/50 dark:bg-emerald-900/15 text-emerald-600 dark:text-emerald-400" 
                                  : "bg-amber-100 dark:bg-amber-950/20 text-amber-600"
                              }`}
                              title="Toggle selection for ALL members for this item"
                            >
                              {item.sharedWith.length} / {people.length}
                            </button>
                          </td>

                          {/* Grid Toggles per person column */}
                          {people.map(p => {
                            const isChecked = item.sharedWith.includes(p.id);
                            return (
                              <td key={p.id} className="p-1 items-center justify-center text-center">
                                <button
                                  type="button"
                                  onClick={() => handleToggleShare(item.id, p.id)}
                                  className={`mx-auto w-6 h-6 rounded-lg flex items-center justify-center border transition-all cursor-pointer ${
                                    isChecked
                                      ? "bg-emerald-500 border-emerald-500 text-white shadow-xs shadow-emerald-500/10 hover:bg-emerald-600"
                                      : isDarkMode
                                        ? "border-slate-800 bg-slate-950/40 hover:border-slate-700 text-transparent hover:text-slate-700"
                                        : "border-slate-200 bg-slate-100 hover:border-slate-300 text-transparent hover:text-slate-300"
                                  }`}
                                >
                                  <Check className="w-4 h-4" />
                                </button>
                              </td>
                            );
                          })}

                          {/* Row deletion trash triggers */}
                          <td className="p-3 text-center">
                            <button
                              type="button"
                              onClick={() => handleDeleteItem(item.id)}
                              className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-md transition-all"
                              title="Delete Row"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Ledger Empty States warnings */}
              {items.length === 0 && (
                <div className="text-center py-12 text-slate-400 dark:text-slate-500 text-sm">
                  <Receipt className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-700 mb-2 animate-bounce" />
                  Your ledger holds no rows.<br />Click **Add Bill Row** above to list food item prices.
                </div>
              )}

              {/* Add Item Bottom button bar */}
              <div className="p-4 bg-slate-50/30 dark:bg-slate-950/15 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                <button
                  type="button"
                  onClick={handleAddItem}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-800 dark:text-slate-300 dark:hover:text-white flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-4.5 h-4.5" /> Load another line entry
                </button>
              </div>
            </section>
          </div>
        </div>

        {/* SECTION: Global bill report summaries */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6 items-start">
          
          {/* Summary Box Left Side */}
          <section className={`lg:col-span-4 p-5 rounded-2xl border shadow-xs ${isDarkMode ? "bg-slate-900/40 border-slate-800/80 hover:border-slate-700" : "bg-white border-slate-200"} transition-all`}>
            <div className="flex items-center gap-2 mb-4">
              <span className={`p-1.5 rounded-lg ${isDarkMode ? "bg-emerald-950/40 text-emerald-400" : "bg-emerald-50 text-emerald-600"}`}>
                <Receipt className="w-4.5 h-4.5" />
              </span>
              <h2 className="font-display font-bold text-base">Receipt Statement</h2>
            </div>

            <div className="space-y-2.5 text-xs font-medium">
              <div className="flex justify-between items-center py-1 border-b border-dashed border-slate-100 dark:border-slate-800 pb-2">
                <span className="text-slate-500">Food Subtotal:</span>
                <span className="font-mono text-slate-800 dark:text-slate-200">{formatCurrency(summary.foodSubtotal, currency)}</span>
              </div>
              
              <div className="flex justify-between items-center py-1 text-slate-500">
                <span>Service Charge ({taxConfig.serviceChargePercent}%):</span>
                <span className="font-mono text-slate-700 dark:text-slate-300">{formatCurrency(summary.serviceChargeAmount, currency)}</span>
              </div>
              
              <div className="flex justify-between items-center py-1 text-slate-500">
                <span>CGST ({taxConfig.cgstPercent}%):</span>
                <span className="font-mono text-slate-700 dark:text-slate-300">{formatCurrency(summary.cgstAmount, currency)}</span>
              </div>

              <div className="flex justify-between items-center py-1 text-slate-500 border-b border-dashed border-slate-100 dark:border-slate-800 pb-2">
                <span>SGST ({taxConfig.sgstPercent}%):</span>
                <span className="font-mono text-slate-700 dark:text-slate-300">{formatCurrency(summary.sgstAmount, currency)}</span>
              </div>

              <div className="flex justify-between items-center py-1 text-slate-500 font-semibold">
                <span>Total Accumulated Fees:</span>
                <span className="font-mono text-violet-600 dark:text-violet-400 font-bold">{formatCurrency(summary.totalTaxesAndFees, currency)}</span>
              </div>

              {people.length > 0 && (
                <div className="bg-violet-50/40 dark:bg-violet-950/10 p-2.5 rounded-xl border border-violet-100/50 dark:border-violet-900/20 mt-1 flex justify-between items-center text-[11px] font-bold text-violet-700 dark:text-violet-400">
                  <span>Per Person Fee Share:</span>
                  <span className="font-mono text-sm">{formatCurrency(summary.totalTaxesAndFees / people.length, currency)}</span>
                </div>
              )}
              
              <div className="flex justify-between items-center pt-3 border-t border-slate-200 dark:border-slate-800 text-sm font-extrabold">
                <span className="text-slate-800 dark:text-slate-100 uppercase tracking-wider font-display text-xs">Total grand bill:</span>
                <span className="font-mono text-lg text-emerald-600 dark:text-emerald-400">{formatCurrency(summary.grandTotal, currency)}</span>
              </div>
            </div>

            {/* Quick Summary sharing utilities */}
            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <button
                type="button"
                onClick={handleDownloadSpreadsheet}
                className="w-full py-3 bg-emerald-600 dark:bg-emerald-500 hover:bg-emerald-700 dark:hover:bg-emerald-600 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-lg shadow-emerald-500/25 active:scale-95 text-center font-sans tracking-wide border border-transparent"
              >
                <FileSpreadsheet className="w-4 h-4" /> Download Excel/Spreadsheet
              </button>

              <button
                type="button"
                onClick={() => handleCopyToClipboard()}
                className="w-full py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all text-slate-700 dark:text-slate-300 cursor-pointer"
              >
                {copiedAll ? <Check className="w-3.5 h-3.5 text-emerald-500 animate-scale" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedAll ? "Copied General slip!" : "Copy General Text Slip"}
              </button>
            </div>
          </section>

          {/* Individual Split Slips Cards */}
          <section className="lg:col-span-8 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className={`p-1.5 rounded-lg ${isDarkMode ? "bg-emerald-950/40 text-emerald-400" : "bg-emerald-50 text-emerald-600"}`}>
                  <TrendingUp className="w-4.5 h-4.5" />
                </span>
                <h2 className="font-display font-bold text-base">Individual Split slips</h2>
              </div>
              <p className="text-[10px] text-slate-400 font-mono">Totals sum perfectly up to Grand Bill</p>
            </div>

            {/* Individual Grid Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {summary.personSummaries.map((ps) => {
                const hasEaten = ps.itemsEaten.length > 0;
                const isSingleCopied = copiedPersonId === ps.personId;
                return (
                  <div 
                    key={ps.personId} 
                    className={`group relative p-4.5 rounded-2xl border flex flex-col justify-between transition-all duration-300 hover:shadow-md ${
                      isDarkMode 
                        ? "bg-slate-900/30 border-slate-800/80 hover:border-slate-700" 
                        : "bg-white border-slate-150 hover:border-slate-300"
                    }`}
                  >
                    <div>
                      {/* Person Title Bar */}
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 rounded-full font-bold flex items-center justify-center text-xs uppercase shadow-xs">
                            {ps.name.charAt(0)}
                          </div>
                          <div>
                            <h3 className="font-display font-bold text-sm text-slate-800 dark:text-slate-100">{ps.name}</h3>
                            <p className="text-[9px] text-slate-400 font-mono uppercase tracking-wider">Split Ticket</p>
                          </div>
                        </div>

                        {/* Person Split Share count badge */}
                        <div className="text-right">
                          <span className="text-xs font-extrabold font-mono text-emerald-600 dark:text-emerald-400">
                            {formatCurrency(ps.totalOwed, currency)}
                          </span>
                        </div>
                      </div>

                      {/* Items split detailed list */}
                      <div className="space-y-1.5 border-t border-slate-100 dark:border-slate-800/60 pt-3.5 mb-3">
                        <span className="block text-[9px] font-extrabold uppercase text-slate-400 tracking-wider">Dishes Shared</span>
                        {ps.itemsEaten.map((item, idx) => {
                          const itemTotalStr = formatCurrency(item.itemPrice * item.itemQty, currency);
                          const perPersonVal = formatCurrency(item.individualShare, currency);
                          return (
                            <div key={idx} className="flex justify-between items-start text-xs text-slate-500 gap-2">
                              {/* Item details */}
                              <div className="truncate max-w-[140px] leading-tight">
                                <span className="font-semibold text-slate-700 dark:text-slate-300">{item.itemName}</span>
                                <span className="block text-[9px] text-slate-400 font-mono">
                                  {item.itemQty}x @ {formatCurrency(item.itemPrice, currency)} ({itemTotalStr})
                                </span>
                              </div>
                              {/* Shared pricing split */}
                              <div className="text-right font-mono text-[11px] font-medium text-slate-700 dark:text-slate-300">
                                {perPersonVal}
                                <span className="block text-[8px] text-slate-400 font-sans tracking-wide">split 1/{item.shareCount}</span>
                              </div>
                            </div>
                          );
                        })}

                        {!hasEaten && (
                          <div className="text-left font-mono py-1 rounded-lg text-[10px] text-amber-500 leading-relaxed max-w-[180px]">
                            ⚠️ Has not shared any dish. Only paying General Tax Share!
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Footnote details for Tax and Actions */}
                    <div className="border-t border-slate-100 dark:border-slate-800/60 pt-3 mt-3">
                      <div className="flex justify-between items-center text-[10px] text-slate-400 mb-3 font-medium">
                        <span>Items Subtotal: {formatCurrency(ps.itemSubtotal, currency)}</span>
                        <span>Tax Split: {formatCurrency(ps.taxShare, currency)}</span>
                      </div>

                      {/* Quick copy, send icons */}
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleCopyToClipboard(ps.personId)}
                          className={`flex-1 py-1.5 rounded-lg border text-[11px] font-semibold flex items-center justify-center gap-1 cursor-pointer transition-all ${
                            isSingleCopied 
                              ? "bg-slate-900 border-slate-800 text-white" 
                              : isDarkMode 
                                ? "border-slate-800 hover:bg-slate-800 text-slate-300" 
                                : "border-slate-200 hover:bg-slate-50 text-slate-600"
                          }`}
                        >
                          {isSingleCopied ? <Check className="w-3 h-3 text-emerald-400 animate-scale" /> : <Copy className="w-3 h-3" />}
                          {isSingleCopied ? "Copied!" : "Copy Receipt"}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleShareToWhatsApp(ps.personId)}
                          className={`px-3 py-1.5 rounded-lg border flex items-center justify-center gap-1 cursor-pointer transition-all ${
                            isDarkMode 
                              ? "border-emerald-800/50 bg-emerald-950/10 text-emerald-400 hover:bg-emerald-900/20" 
                              : "border-emerald-200 bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                          }`}
                          title={`Share ${ps.name}'s split directly to WhatsApp`}
                        >
                          <Share2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}

              {people.length === 0 && (
                <div className="col-span-full text-center py-12 text-slate-400 dark:text-slate-500 text-sm border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
                  Add some names in the left-hand panel to distribute subtotals!
                </div>
              )}
            </div>
          </section>
        </div>
      </main>

      {/* FOOTER */}
      <footer className="mt-16 py-8 border-t border-slate-250 dark:border-slate-850 text-center text-xs text-slate-400 dark:text-slate-500 max-w-7xl mx-auto px-6">
        <p className="font-display font-medium">Vibe Split Bill Calculator — Accurate and itemized group split solver.</p>
        <p className="font-mono mt-1 text-[10px] tracking-wide text-slate-500 dark:text-slate-600">Built with React + Tailwind v4 + Motion animations.</p>
      </footer>
    </div>
  );
}
