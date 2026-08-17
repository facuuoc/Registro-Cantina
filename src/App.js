import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  Edit2,
  List,
  Check,
  ChevronDown,
  ChevronUp,
  X,
  BarChart3,
  Calendar,
  ArrowRightLeft,
  Coins,
  Search,
  RefreshCw,
  History,
  Archive,
  Download,
  Copy,
  Settings,
  Wifi,
  WifiOff,
  ToggleLeft,
  ToggleRight,
  Users,
  Package,
  Clock,
  ShieldCheck,
  AlertCircle,
  ChevronRight,
  Receipt,
  ArrowUpRight,
  DollarSign,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  AlertTriangle,
} from "lucide-react";

// --- CONFIGURACIÓN DE FIREBASE ---
import { initializeApp } from "firebase/app";
import {
  getFirestore,
  collection,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  writeBatch,
  arrayUnion,
  setDoc,
} from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAl0at8eMnAyOXcHV2MI2qcWQ8_d3tWttg",
  authDomain: "cantina-6fe2c.firebaseapp.com",
  projectId: "cantina-6fe2c",
  storageBucket: "cantina-6fe2c.firebasestorage.app",
  messagingSenderId: "302492847916",
  appId: "1:302492847916:web:78730d4188126b4fc62689",
  measurementId: "G-BR4SM1CTJV",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// --- FEEDBACK HÁPTICO Y SONIDO NATIVO SINTETIZADO ---
const triggerHaptic = (ms = 15) => {
  if (typeof window !== "undefined" && navigator.vibrate) {
    try {
      navigator.vibrate(ms);
    } catch (e) {}
  }
};

const playFeedbackSound = (type = "add") => {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === "add") {
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.04);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.04);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.04);
    } else if (type === "success") {
      osc.frequency.setValueAtTime(523.25, ctx.currentTime);
      osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.06);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.15);
    } else if (type === "remove") {
      osc.frequency.setValueAtTime(450, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(250, ctx.currentTime + 0.04);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.04);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.04);
    }
  } catch (e) {}
};

const hapticFeedback = (type = "add") => {
  triggerHaptic(type === "success" ? [20, 60, 20] : 15);
  playFeedbackSound(type);
};

// --- PRODUCTOS POR DEFECTO ---
const DEFAULT_PRODUCTS = [
  {
    id: "66",
    name: "Cerveza 66",
    packSize: 12,
    packPrice: 80000,
    unitPrice: 6000,
    active: true,
  },
  {
    id: "ouro",
    name: "Ouro Fino",
    packSize: 12,
    packPrice: 50000,
    unitPrice: 4000,
    active: true,
  },
  {
    id: "ultra",
    name: "Michelob Ultra",
    packSize: 12,
    packPrice: 60000,
    unitPrice: 5000,
    active: true,
  },
  {
    id: "skol",
    name: "Skol",
    packSize: 15,
    packPrice: 75000,
    unitPrice: 5000,
    active: true,
  },
  {
    id: "michelob",
    name: "Michelob",
    packSize: 12,
    packPrice: 60000,
    unitPrice: 5000,
    active: true,
  },
  {
    id: "heineken_lata",
    name: "Heineken Lata",
    packSize: 12,
    packPrice: 60000,
    unitPrice: 5000,
    active: true,
  },
  {
    id: "heineken_botella",
    name: "Heineken 1L",
    packSize: 1,
    packPrice: 18000,
    unitPrice: 18000,
    active: true,
  },
  {
    id: "coca",
    name: "Coca-Cola",
    packSize: 1,
    packPrice: 15000,
    unitPrice: 15000,
    active: true,
  },
  {
    id: "agua",
    name: "Agua Mineral",
    packSize: 1,
    packPrice: 5000,
    unitPrice: 5000,
    active: true,
  },
  {
    id: "hielo",
    name: "Bolsa de Hielo",
    packSize: 1,
    packPrice: 5000,
    unitPrice: 5000,
    active: true,
  },
];

const DEFAULT_TEAMS = [
  { id: "italia", name: "Italia", active: true },
  { id: "sport_kine", name: "Sport Kine", active: true },
  { id: "estrella_roja", name: "Estrella Roja", active: true },
  { id: "6_enero", name: "6 de Ener RC", active: true },
  { id: "esquinita", name: "La Esquinita FC", active: true },
  { id: "academia", name: "La Academia", active: true },
  { id: "sorpresa", name: "Sorpresa", active: true },
  { id: "boca", name: "Boca", active: true },
  { id: "norteno", name: "Norteño", active: true },
  { id: "real_madrid", name: "Real Madrid", active: true },
  { id: "gremio", name: "Gremio", active: true },
  { id: "transferencias", name: "Transferencias", active: true },
];

const formatGs = (num) => `Gs. ${(Number(num) || 0).toLocaleString("es-PY")}`;

export default function App() {
  const [activeTab, setActiveTab] = useState("pos");

  const [cart, setCart] = useState([]);
  const [selectedTeam, setSelectedTeam] = useState("");
  const [savedOrders, setSavedOrders] = useState([]);
  const [closures, setClosures] = useState([]);
  const [editingOrderId, setEditingOrderId] = useState(null);
  const [isCartModalOpen, setIsCartModalOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [copiedNotification, setCopiedNotification] = useState(false);

  // Modal Últimos 5 Despachos
  const [isRecentModalOpen, setIsRecentModalOpen] = useState(false);

  // Modal Action Sheet Nativo iOS
  const [actionSheet, setActionSheet] = useState({
    isOpen: false,
    title: "",
    message: "",
    confirmText: "",
    isDestructive: true,
    onConfirm: null,
  });

  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [pendingSyncCount, setPendingSyncCount] = useState(0);

  const [productsList, setProductsList] = useState(() => {
    const local = localStorage.getItem("pos_local_products");
    return local ? JSON.parse(local) : DEFAULT_PRODUCTS;
  });

  const [teamsList, setTeamsList] = useState(() => {
    const local = localStorage.getItem("pos_local_teams");
    if (!local) return DEFAULT_TEAMS;
    const parsed = JSON.parse(local);
    return parsed.map((t, idx) =>
      typeof t === "string"
        ? { id: `team_${idx}_${Date.now()}`, name: t, active: true }
        : t
    );
  });

  const [searchTeam, setSearchTeam] = useState("");
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);
  const [customItem, setCustomItem] = useState({ name: "", price: "" });
  const [transferData, setTransferData] = useState({ name: "", price: "" });
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);

  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [productForm, setProductForm] = useState({
    id: "",
    name: "",
    packSize: 12,
    packPrice: "",
    unitPrice: "",
    active: true,
  });

  const [isEditTeamModalOpen, setIsEditTeamModalOpen] = useState(false);
  const [teamForm, setTeamForm] = useState({ id: "", name: "", active: true });
  const [newTeamInput, setNewTeamInput] = useState("");

  const [expandedDates, setExpandedDates] = useState({});
  const [expandedTeams, setExpandedTeams] = useState({});

  // Pagos parciales consolidados
  const [isPartialModalOpen, setIsPartialModalOpen] = useState(false);
  const [partialAmount, setPartialAmount] = useState("");
  const [teamToAbonar, setTeamToAbonar] = useState(null);

  // Abrir Action Sheet iOS
  const showActionSheet = ({
    title,
    message,
    confirmText = "Confirmar",
    isDestructive = true,
    onConfirm,
  }) => {
    setActionSheet({
      isOpen: true,
      title,
      message,
      confirmText,
      isDestructive,
      onConfirm,
    });
  };

  const closeActionSheet = () => {
    setActionSheet((prev) => ({ ...prev, isOpen: false }));
  };

  // Sincronización Offline
  const syncOfflineQueue = useCallback(async () => {
    const queue = JSON.parse(localStorage.getItem("pos_offline_queue") || "[]");
    if (queue.length === 0) return;

    setIsProcessing(true);
    const failedItems = [];

    for (const action of queue) {
      try {
        if (action.type === "ADD_ORDER") {
          await addDoc(collection(db, "pos_orders"), action.payload);
        } else if (action.type === "UPDATE_ORDER") {
          await updateDoc(doc(db, "pos_orders", action.id), action.payload);
        } else if (action.type === "DELETE_ORDER") {
          await deleteDoc(doc(db, "pos_orders", action.id));
        }
      } catch (err) {
        console.error("Error sincronizando acción offline:", err);
        failedItems.push(action);
      }
    }

    localStorage.setItem("pos_offline_queue", JSON.stringify(failedItems));
    setPendingSyncCount(failedItems.length);
    setIsProcessing(false);
  }, []);

  const queueOfflineAction = (type, payload, id = null) => {
    const queue = JSON.parse(localStorage.getItem("pos_offline_queue") || "[]");
    queue.push({ type, payload, id, timestamp: Date.now() });
    localStorage.setItem("pos_offline_queue", JSON.stringify(queue));
    setPendingSyncCount(queue.length);
  };

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      syncOfflineQueue();
    };
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [syncOfflineQueue]);

  useEffect(() => {
    const unsubOrders = onSnapshot(
      collection(db, "pos_orders"),
      (snapshot) => {
        const ordersData = snapshot.docs.map((d) => ({
          ...d.data(),
          id: d.id,
        }));
        setSavedOrders(ordersData);
        localStorage.setItem("pos_local_orders", JSON.stringify(ordersData));
      },
      () => {
        const local = localStorage.getItem("pos_local_orders");
        if (local) setSavedOrders(JSON.parse(local));
      }
    );

    const unsubClosures = onSnapshot(
      collection(db, "pos_closures"),
      (snapshot) => {
        const closuresData = snapshot.docs.map((d) => ({
          ...d.data(),
          id: d.id,
        }));
        setClosures(
          closuresData.sort(
            (a, b) => new Date(b.closedAt) - new Date(a.closedAt)
          )
        );
      },
      (err) => console.log("Offline closures fallback", err)
    );

    const unsubConfigProd = onSnapshot(
      doc(db, "pos_config", "products_catalog"),
      (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data().list;
          setProductsList(data);
          localStorage.setItem("pos_local_products", JSON.stringify(data));
        } else {
          setDoc(doc(db, "pos_config", "products_catalog"), {
            list: DEFAULT_PRODUCTS,
          });
        }
      },
      () => {
        const local = localStorage.getItem("pos_local_products");
        if (local) setProductsList(JSON.parse(local));
      }
    );

    const unsubConfigTeams = onSnapshot(
      doc(db, "pos_config", "teams_catalog"),
      (docSnap) => {
        if (docSnap.exists()) {
          const raw = docSnap.data().list;
          const normalized = raw.map((t, idx) =>
            typeof t === "string"
              ? { id: `team_${idx}_${Date.now()}`, name: t, active: true }
              : t
          );
          setTeamsList(normalized);
          localStorage.setItem("pos_local_teams", JSON.stringify(normalized));
        } else {
          setDoc(doc(db, "pos_config", "teams_catalog"), {
            list: DEFAULT_TEAMS,
          });
        }
      },
      () => {
        const local = localStorage.getItem("pos_local_teams");
        if (local) setTeamsList(JSON.parse(local));
      }
    );

    return () => {
      unsubOrders();
      unsubClosures();
      unsubConfigProd();
      unsubConfigTeams();
    };
  }, []);

  useEffect(() => {
    if (selectedTeam === "Transferencias" && !editingOrderId) {
      setCart([]);
    }
  }, [selectedTeam, editingOrderId]);

  const productsMap = useMemo(() => {
    return productsList.reduce((acc, p) => {
      acc[p.id] = p;
      return acc;
    }, {});
  }, [productsList]);

  const cartUnitsCount = useMemo(() => {
    return cart.reduce((acc, item) => {
      if (item.baseId) {
        acc[item.baseId] = (acc[item.baseId] || 0) + item.units;
      }
      return acc;
    }, {});
  }, [cart]);

  const activeProducts = useMemo(() => {
    return productsList.filter((p) => p.active);
  }, [productsList]);

  const activeTeams = useMemo(() => {
    return teamsList.filter((t) => t.active);
  }, [teamsList]);

  const activeOrders = useMemo(
    () => savedOrders.filter((o) => !o.archived),
    [savedOrders]
  );
  const pendingOrders = useMemo(
    () => activeOrders.filter((o) => o.status === "pending"),
    [activeOrders]
  );

  // ÚLTIMOS 5 DESPACHOS EN VIVO
  const recentOrdersList = useMemo(() => {
    return [...activeOrders]
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, 5);
  }, [activeOrders]);

  const getJornadaKey = (isoString) => {
    const d = new Date(isoString);
    const day = d.getDay();
    if (day === 6) {
      return `fds_${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
        2,
        "0"
      )}-${String(d.getDate()).padStart(2, "0")}`;
    } else if (day === 0) {
      const sat = new Date(d);
      sat.setDate(d.getDate() - 1);
      return `fds_${sat.getFullYear()}-${String(sat.getMonth() + 1).padStart(
        2,
        "0"
      )}-${String(sat.getDate()).padStart(2, "0")}`;
    }
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
      2,
      "0"
    )}-${String(d.getDate()).padStart(2, "0")}`;
  };

  const formatDisplayDate = (jornadaKey) => {
    if (jornadaKey.startsWith("fds_")) {
      const satDateStr = jornadaKey.replace("fds_", "");
      const [year, month, day] = satDateStr.split("-");
      const sat = new Date(Number(year), Number(month) - 1, Number(day));
      const sun = new Date(sat);
      sun.setDate(sat.getDate() + 1);
      const monthName = sat.toLocaleDateString("es-PY", { month: "short" });
      return `Fin de Semana (${sat.getDate()} y ${sun.getDate()} ${monthName})`;
    }
    const [year, month, day] = jornadaKey.split("-");
    const d = new Date(Number(year), Number(month) - 1, Number(day));
    const formatted = d.toLocaleDateString("es-PY", {
      weekday: "short",
      day: "2-digit",
      month: "short",
    });
    return formatted.charAt(0).toUpperCase() + formatted.slice(1);
  };

  const calculateItemPrice = (baseId, totalUnits) => {
    const prod = productsMap[baseId];
    if (!prod) return 0;
    if (prod.packSize === 1) return totalUnits * prod.unitPrice;

    const packs = Math.floor(totalUnits / prod.packSize);
    let remainder = totalUnits % prod.packSize;
    let halfPacks = 0;
    let quarterPacks = 0;

    if (prod.packSize === 12) {
      if (remainder >= 6) {
        halfPacks = 1;
        remainder -= 6;
      }
      if (remainder >= 3) {
        quarterPacks = 1;
        remainder -= 3;
      }
    }

    return (
      packs * prod.packPrice +
      halfPacks * (prod.packPrice / 2) +
      quarterPacks * (prod.packPrice / 4) +
      remainder * prod.unitPrice
    );
  };

  const formatUnitsForDisplay = (baseId, totalUnits) => {
    const prod = productsMap[baseId];
    if (!prod || prod.packSize === 1) return `${totalUnits} un`;

    const packs = Math.floor(totalUnits / prod.packSize);
    let remainder = totalUnits % prod.packSize;
    let halfPacks = 0;
    let quarterPacks = 0;

    if (prod.packSize === 12) {
      if (remainder >= 6) {
        halfPacks = 1;
        remainder -= 6;
      }
      if (remainder >= 3) {
        quarterPacks = 1;
        remainder -= 3;
      }
    }

    const parts = [];
    if (packs > 0) parts.push(`${packs} Pack`);
    if (halfPacks > 0) parts.push(`6 un`);
    if (quarterPacks > 0) parts.push(`3 un`);
    if (remainder > 0) parts.push(`${remainder} un`);

    return parts.join(" + ") || `${totalUnits} un`;
  };

  const cartWithSubtotals = useMemo(() => {
    return cart.map((item) => ({
      ...item,
      subtotal:
        item.isCustom || item.isTransfer
          ? item.price * item.units
          : calculateItemPrice(item.baseId, item.units),
    }));
  }, [cart, productsMap]);

  const cartTotal = useMemo(() => {
    return cartWithSubtotals.reduce((sum, item) => sum + item.subtotal, 0);
  }, [cartWithSubtotals]);

  const totalCartItemsCount = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.units, 0);
  }, [cart]);

  const addToCart = (baseId, addedUnits) => {
    hapticFeedback("add");
    const prod = productsMap[baseId];
    if (!prod) return;
    setCart((prev) => {
      const existing = prev.find(
        (item) => item.baseId === baseId && !item.isCustom && !item.isTransfer
      );
      if (existing) {
        return prev.map((item) =>
          item.baseId === baseId && !item.isCustom && !item.isTransfer
            ? { ...item, units: item.units + addedUnits }
            : item
        );
      }
      return [
        ...prev,
        {
          baseId,
          name: prod.name,
          units: addedUnits,
          isCustom: false,
          isTransfer: false,
        },
      ];
    });
  };

  const addCustomItem = () => {
    if (!customItem.name.trim() || !customItem.price) return;
    hapticFeedback("add");
    setCart((prev) => [
      ...prev,
      {
        id: `custom-${Date.now()}`,
        name: customItem.name.trim(),
        price: parseInt(customItem.price, 10),
        units: 1,
        isCustom: true,
        isTransfer: false,
      },
    ]);
    setCustomItem({ name: "", price: "" });
    setIsCustomModalOpen(false);
  };

  const addTransferItem = () => {
    if (!transferData.name.trim() || !transferData.price) return;
    hapticFeedback("add");
    setCart((prev) => [
      ...prev,
      {
        id: `transfer-${Date.now()}`,
        name: transferData.name.trim(),
        price: parseInt(transferData.price, 10),
        units: 1,
        isCustom: false,
        isTransfer: true,
      },
    ]);
    setTransferData({ name: "", price: "" });
  };

  const updateQuantity = (identifier, isSpecial, delta) => {
    hapticFeedback(delta > 0 ? "add" : "remove");
    setCart((prev) =>
      prev
        .map((item) => {
          const match = isSpecial
            ? item.id === identifier
            : item.baseId === identifier && !item.isCustom && !item.isTransfer;
          if (match) {
            const newUnits = item.units + delta;
            return newUnits > 0 ? { ...item, units: newUnits } : null;
          }
          return item;
        })
        .filter(Boolean)
    );
  };

  const handleSaveOrder = async () => {
    if (!selectedTeam) return alert("Por favor selecciona un equipo.");
    if (cart.length === 0) return;

    setIsProcessing(true);
    const orderData = {
      team: selectedTeam,
      items: cartWithSubtotals,
      total: cartTotal,
      status: "pending",
      amountPaid: 0,
      paymentHistory: [],
      archived: false,
      timestamp: new Date().toISOString(),
    };

    try {
      if (editingOrderId) {
        const updatePayload = {
          team: selectedTeam,
          items: cartWithSubtotals,
          total: cartTotal,
        };
        if (isOnline) {
          await updateDoc(doc(db, "pos_orders", editingOrderId), updatePayload);
        } else {
          queueOfflineAction("UPDATE_ORDER", updatePayload, editingOrderId);
          setSavedOrders((prev) =>
            prev.map((o) =>
              o.id === editingOrderId ? { ...o, ...updatePayload } : o
            )
          );
        }
        setEditingOrderId(null);
      } else {
        if (isOnline) {
          await addDoc(collection(db, "pos_orders"), orderData);
        } else {
          const fakeId = `offline_${Date.now()}`;
          queueOfflineAction("ADD_ORDER", orderData);
          setSavedOrders((prev) => [...prev, { ...orderData, id: fakeId }]);
        }
      }
      hapticFeedback("success");
      setCart([]);
      setSelectedTeam("");
      setTransferData({ name: "", price: "" });
      setIsCartModalOpen(false);
    } catch (error) {
      console.error("Error guardando:", error);
      queueOfflineAction(
        editingOrderId ? "UPDATE_ORDER" : "ADD_ORDER",
        orderData,
        editingOrderId
      );
      alert("⚠️ Guardado en memoria local.");
    } finally {
      setIsProcessing(false);
    }
  };

  const markTeamAsPaid = async (teamOrders) => {
    if (isProcessing || !teamOrders || teamOrders.length === 0) return;
    setIsProcessing(true);

    try {
      if (isOnline) {
        const batch = writeBatch(db);
        teamOrders.forEach((order) => {
          const pendingToPay = order.total - (order.amountPaid || 0);
          if (pendingToPay > 0) {
            const newPayment = {
              amount: pendingToPay,
              timestamp: new Date().toISOString(),
            };
            batch.update(doc(db, "pos_orders", order.id), {
              status: "paid",
              amountPaid: order.total,
              paymentHistory: arrayUnion(newPayment),
            });
          }
        });
        await batch.commit();
      } else {
        teamOrders.forEach((order) => {
          const pendingToPay = order.total - (order.amountPaid || 0);
          if (pendingToPay > 0) {
            const newPayment = {
              amount: pendingToPay,
              timestamp: new Date().toISOString(),
            };
            const updatePayload = {
              status: "paid",
              amountPaid: order.total,
              paymentHistory: [...(order.paymentHistory || []), newPayment],
            };
            queueOfflineAction("UPDATE_ORDER", updatePayload, order.id);
            setSavedOrders((prev) =>
              prev.map((o) =>
                o.id === order.id ? { ...o, ...updatePayload } : o
              )
            );
          }
        });
      }
      hapticFeedback("success");
    } catch (error) {
      console.error("Error al cobrar cuenta:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePartialPayment = async () => {
    if (!teamToAbonar || !partialAmount) return;
    let amountToDistribute = parseInt(partialAmount, 10);
    if (isNaN(amountToDistribute) || amountToDistribute <= 0) return;

    setIsProcessing(true);
    try {
      const ordersToUpdate = [];
      for (const order of teamToAbonar.orders) {
        if (amountToDistribute <= 0) break;
        const currentPaid = order.amountPaid || 0;
        const pendingInOrder = order.total - currentPaid;

        if (pendingInOrder > 0) {
          const paymentForThis = Math.min(pendingInOrder, amountToDistribute);
          const newTotalPaid = currentPaid + paymentForThis;
          const isFullyPaid = newTotalPaid >= order.total;
          const paymentItem = {
            amount: paymentForThis,
            timestamp: new Date().toISOString(),
          };

          ordersToUpdate.push({
            id: order.id,
            status: isFullyPaid ? "paid" : "pending",
            amountPaid: newTotalPaid,
            paymentItem,
          });

          amountToDistribute -= paymentForThis;
        }
      }

      if (isOnline) {
        const batch = writeBatch(db);
        ordersToUpdate.forEach((u) => {
          batch.update(doc(db, "pos_orders", u.id), {
            status: u.status,
            amountPaid: u.amountPaid,
            paymentHistory: arrayUnion(u.paymentItem),
          });
        });
        await batch.commit();
      } else {
        ordersToUpdate.forEach((u) => {
          const original = teamToAbonar.orders.find((o) => o.id === u.id);
          const updatePayload = {
            status: u.status,
            amountPaid: u.amountPaid,
            paymentHistory: [
              ...(original?.paymentHistory || []),
              u.paymentItem,
            ],
          };
          queueOfflineAction("UPDATE_ORDER", updatePayload, u.id);
          setSavedOrders((prev) =>
            prev.map((o) => (o.id === u.id ? { ...o, ...updatePayload } : o))
          );
        });
      }

      hapticFeedback("success");
      setIsPartialModalOpen(false);
      setPartialAmount("");
      setTeamToAbonar(null);
    } catch (error) {
      console.error("Error en abono:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  // Eliminación de cuenta con Action Sheet
  const deleteTeamOrdersPermanently = (teamOrders, teamName) => {
    showActionSheet({
      title: "Eliminar Cuenta",
      message: `¿Estás seguro de eliminar todos los consumos pendientes de ${teamName}? Esta acción no se puede deshacer.`,
      confirmText: "Eliminar Cuenta",
      isDestructive: true,
      onConfirm: async () => {
        try {
          if (isOnline) {
            const batch = writeBatch(db);
            teamOrders.forEach((o) =>
              batch.delete(doc(db, "pos_orders", o.id))
            );
            await batch.commit();
          } else {
            teamOrders.forEach((o) => {
              queueOfflineAction("DELETE_ORDER", {}, o.id);
              setSavedOrders((prev) => prev.filter((item) => item.id !== o.id));
            });
          }
          hapticFeedback("remove");
        } catch (error) {
          console.error("Error al borrar cuenta:", error);
        }
      },
    });
  };

  // Cierre de jornada con Action Sheet
  const handleCerrarJornada = () => {
    if (activeOrders.length === 0)
      return alert("No hay pedidos activos para cerrar.");

    showActionSheet({
      title: "Cerrar Jornada Actual",
      message:
        "Los registros activos se archivarán y las deudas quedarán guardadas en el historial de cierres.",
      confirmText: "Cerrar Jornada",
      isDestructive: true,
      onConfirm: async () => {
        setIsProcessing(true);
        const pendingByTeam = {};
        const totalByTeam = {};

        activeOrders.forEach((o) => {
          const bal = o.total - (o.amountPaid || 0);
          totalByTeam[o.team] = (totalByTeam[o.team] || 0) + o.total;
          if (bal > 0)
            pendingByTeam[o.team] = (pendingByTeam[o.team] || 0) + bal;
        });

        const teamDebtsArray = Object.entries(pendingByTeam);
        const teamTotalsArray = Object.entries(totalByTeam);

        try {
          await addDoc(collection(db, "pos_closures"), {
            closedAt: new Date().toISOString(),
            totals: dailyReport.totals,
            productSales: dailyReport.productSales,
            customSales: dailyReport.customSales,
            transferSales: dailyReport.transferSales,
            teamDebts: teamDebtsArray,
            teamTotals: teamTotalsArray,
            orderCount: activeOrders.length,
          });

          const batch = writeBatch(db);
          activeOrders.forEach((o) => {
            batch.update(doc(db, "pos_orders", o.id), { archived: true });
          });
          await batch.commit();

          hapticFeedback("success");
          setActiveTab("pos");
        } catch (error) {
          console.error("Error cerrando jornada:", error);
          alert("Error al cerrar jornada.");
        } finally {
          setIsProcessing(false);
        }
      },
    });
  };

  const saveProductsCatalog = async (updatedList) => {
    setProductsList(updatedList);
    localStorage.setItem("pos_local_products", JSON.stringify(updatedList));
    if (isOnline) {
      try {
        await setDoc(doc(db, "pos_config", "products_catalog"), {
          list: updatedList,
        });
      } catch (e) {
        console.error("Error en nube", e);
      }
    }
  };

  const saveTeamsCatalog = async (updatedList) => {
    setTeamsList(updatedList);
    localStorage.setItem("pos_local_teams", JSON.stringify(updatedList));
    if (isOnline) {
      try {
        await setDoc(doc(db, "pos_config", "teams_catalog"), {
          list: updatedList,
        });
      } catch (e) {
        console.error("Error en nube", e);
      }
    }
  };

  const handleSaveProductForm = () => {
    if (!productForm.name.trim() || !productForm.unitPrice)
      return alert("Completa nombre y precio.");
    const packS = parseInt(productForm.packSize, 10) || 1;
    const packP =
      parseInt(productForm.packPrice, 10) ||
      parseInt(productForm.unitPrice, 10);
    const unitP = parseInt(productForm.unitPrice, 10);

    let updated;
    if (productForm.id) {
      updated = productsList.map((p) =>
        p.id === productForm.id
          ? {
              ...productForm,
              packSize: packS,
              packPrice: packP,
              unitPrice: unitP,
            }
          : p
      );
    } else {
      const newId = `prod_${Date.now()}`;
      updated = [
        ...productsList,
        {
          ...productForm,
          id: newId,
          packSize: packS,
          packPrice: packP,
          unitPrice: unitP,
        },
      ];
    }
    saveProductsCatalog(updated);
    setIsProductModalOpen(false);
  };

  const toggleProductActive = (id) => {
    hapticFeedback("add");
    const updated = productsList.map((p) =>
      p.id === id ? { ...p, active: !p.active } : p
    );
    saveProductsCatalog(updated);
  };

  const deleteProduct = (id, name) => {
    showActionSheet({
      title: "Eliminar Producto",
      message: `¿Eliminar "${name}" del catálogo?`,
      confirmText: "Eliminar Producto",
      isDestructive: true,
      onConfirm: () => {
        const updated = productsList.filter((p) => p.id !== id);
        saveProductsCatalog(updated);
        hapticFeedback("remove");
      },
    });
  };

  const handleAddTeam = () => {
    if (!newTeamInput.trim()) return;
    const name = newTeamInput.trim();
    if (teamsList.some((t) => t.name.toLowerCase() === name.toLowerCase())) {
      return alert("El equipo ya existe.");
    }
    const newTeamObj = { id: `team_${Date.now()}`, name, active: true };
    const updated = [
      ...teamsList.filter((t) => t.name !== "Transferencias"),
      newTeamObj,
      ...teamsList.filter((t) => t.name === "Transferencias"),
    ];
    saveTeamsCatalog(updated);
    setNewTeamInput("");
  };

  const toggleTeamActive = (id) => {
    hapticFeedback("add");
    const updated = teamsList.map((t) =>
      t.id === id ? { ...t, active: !t.active } : t
    );
    saveTeamsCatalog(updated);
  };

  const handleSaveTeamForm = () => {
    if (!teamForm.name.trim()) return alert("Ingresa el nombre del equipo.");
    const updated = teamsList.map((t) =>
      t.id === teamForm.id ? { ...t, name: teamForm.name.trim() } : t
    );
    saveTeamsCatalog(updated);
    setIsEditTeamModalOpen(false);
  };

  const handleDeleteTeam = (teamObj) => {
    if (teamObj.name === "Transferencias")
      return alert("No se puede eliminar Transferencias.");
    showActionSheet({
      title: "Eliminar Equipo",
      message: `¿Eliminar "${teamObj.name}" de la lista de equipos?`,
      confirmText: "Eliminar Equipo",
      isDestructive: true,
      onConfirm: () => {
        const updated = teamsList.filter((t) => t.id !== teamObj.id);
        saveTeamsCatalog(updated);
        hapticFeedback("remove");
      },
    });
  };

  const groupedByDate = useMemo(() => {
    const filtered = searchTeam.trim()
      ? pendingOrders.filter((o) =>
          o.team.toLowerCase().includes(searchTeam.toLowerCase())
        )
      : pendingOrders;

    return filtered.reduce((acc, order) => {
      const jKey = getJornadaKey(order.timestamp);
      if (!acc[jKey]) acc[jKey] = {};
      if (!acc[jKey][order.team]) acc[jKey][order.team] = [];
      acc[jKey][order.team].push(order);
      return acc;
    }, {});
  }, [pendingOrders, searchTeam]);

  const sortedDateKeys = useMemo(() => {
    return Object.keys(groupedByDate).sort((a, b) => {
      const cleanA = a.replace("fds_", "");
      const cleanB = b.replace("fds_", "");
      return new Date(cleanB) - new Date(cleanA);
    });
  }, [groupedByDate]);

  const consolidateTeamItems = (orders) => {
    const map = {};
    orders.forEach((order) => {
      order.items.forEach((item) => {
        const key = item.isTransfer
          ? `transf_${item.name}`
          : item.isCustom
          ? `custom_${item.name}`
          : item.baseId;
        if (!map[key]) {
          map[key] = {
            baseId: item.baseId,
            name: item.name,
            units: 0,
            isCustom: item.isCustom,
            isTransfer: item.isTransfer,
            price: item.price,
          };
        }
        map[key].units += item.units;
      });
    });

    return Object.values(map).map((item) => ({
      ...item,
      subtotal:
        item.isCustom || item.isTransfer
          ? item.price * item.units
          : calculateItemPrice(item.baseId, item.units),
    }));
  };

  const dailyReport = useMemo(() => {
    const report = productsList.map((prod) => ({
      baseId: prod.id,
      name: prod.name,
      units: 0,
      revenue: 0,
    }));
    const customSales = [];
    const transferSales = [];
    const totals = { revenue: 0, collected: 0, pending: 0 };

    activeOrders.forEach((order) => {
      totals.revenue += order.total;
      const paidAmt =
        order.status === "paid" ? order.total : order.amountPaid || 0;
      totals.collected += paidAmt;
      totals.pending += order.total - paidAmt;

      order.items.forEach((item) => {
        if (item.isTransfer) {
          const existing = transferSales.find((c) => c.name === item.name);
          if (existing) {
            existing.units += item.units;
            existing.revenue += item.subtotal;
          } else {
            transferSales.push({
              name: item.name,
              units: item.units,
              revenue: item.subtotal,
            });
          }
        } else if (item.isCustom) {
          const existing = customSales.find((c) => c.name === item.name);
          if (existing) {
            existing.units += item.units;
            existing.revenue += item.subtotal;
          } else {
            customSales.push({
              name: item.name,
              units: item.units,
              revenue: item.subtotal,
            });
          }
        } else {
          const stat = report.find((s) => s.baseId === item.baseId);
          if (stat) {
            stat.units += item.units;
            stat.revenue += item.subtotal;
          }
        }
      });
    });

    return {
      productSales: report.filter((s) => s.units > 0),
      customSales,
      transferSales,
      totals,
    };
  }, [activeOrders, productsList]);

  const getClosureTeamDebts = useCallback(
    (c) => {
      if (c.teamDebts && c.teamDebts.length > 0) return c.teamDebts;
      const debts = {};
      savedOrders.forEach((o) => {
        if (o.archived) {
          const bal = o.total - (o.amountPaid || 0);
          if (bal > 0) debts[o.team] = (debts[o.team] || 0) + bal;
        }
      });
      return Object.entries(debts);
    },
    [savedOrders]
  );

  const downloadReportImage = () => {
    const pendingByTeam = {};
    pendingOrders.forEach((o) => {
      const bal = o.total - (o.amountPaid || 0);
      if (bal > 0) pendingByTeam[o.team] = (pendingByTeam[o.team] || 0) + bal;
    });
    const debtEntries = Object.entries(pendingByTeam);

    const totalHeight = 300 + debtEntries.length * 30;
    const width = 580;

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = totalHeight;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, width, totalHeight);

    ctx.fillStyle = "#1c1c1e";
    if (ctx.roundRect) ctx.roundRect(16, 16, width - 32, totalHeight - 32, 22);
    else ctx.fillRect(16, 16, width - 32, totalHeight - 32);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 20px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Resumen de Jornada", width / 2, 58);

    ctx.fillStyle = "#8e8e93";
    ctx.font = "12px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText(
      new Date().toLocaleDateString("es-PY", {
        weekday: "long",
        day: "2-digit",
        month: "long",
        hour: "2-digit",
        minute: "2-digit",
      }),
      width / 2,
      80
    );

    ctx.strokeStyle = "#2c2c2e";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(32, 100);
    ctx.lineTo(width - 32, 100);
    ctx.stroke();

    let y = 120;
    const boxW = width - 64;

    ctx.fillStyle = "#2c2c2e";
    ctx.fillRect(32, y, boxW, 64);
    ctx.fillStyle = "#8e8e93";
    ctx.font = "10px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText("TOTAL REGISTRADO", 32 + boxW / 2, y + 22);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 16px monospace";
    ctx.fillText(formatGs(dailyReport.totals.revenue), 32 + boxW / 2, y + 48);

    y += 92;

    ctx.fillStyle = debtEntries.length > 0 ? "#ff9f0a" : "#30d158";
    ctx.font = "bold 11px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(
      debtEntries.length > 0 ? "PENDIENTES POR EQUIPO" : "ESTADO: 100% AL DÍA",
      32,
      y
    );
    y += 20;

    if (debtEntries.length > 0) {
      debtEntries.forEach(([t, bal]) => {
        ctx.fillStyle = "#ffffff";
        ctx.font = "13px -apple-system, BlinkMacSystemFont, sans-serif";
        ctx.textAlign = "left";
        ctx.fillText(t, 32, y);
        ctx.textAlign = "right";
        ctx.fillStyle = "#ff9f0a";
        ctx.font = "bold 13px monospace";
        ctx.fillText(formatGs(bal), width - 32, y);
        y += 24;
      });
    } else {
      ctx.fillStyle = "#8e8e93";
      ctx.font = "13px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("No quedaron deudas en esta jornada.", 32, y);
    }

    const link = document.createElement("a");
    link.download = `Cierre_${new Date().toISOString().slice(0, 10)}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const copyReportText = () => {
    let msg = `*RESUMEN DE JORNADA*\n`;
    msg += `------------------------------------\n`;
    msg += `*TOTAL REGISTRADO:* ${formatGs(dailyReport.totals.revenue)}\n`;
    msg += `------------------------------------\n\n`;

    const pendingByTeam = {};
    pendingOrders.forEach((o) => {
      const bal = o.total - (o.amountPaid || 0);
      if (bal > 0) pendingByTeam[o.team] = (pendingByTeam[o.team] || 0) + bal;
    });

    const debtEntries = Object.entries(pendingByTeam);
    if (debtEntries.length > 0) {
      msg += `*PENDIENTES POR EQUIPO:*\n`;
      debtEntries.forEach(([t, bal]) => {
        msg += `🔴 *${t}:* ${formatGs(bal)}\n`;
      });
    } else {
      msg += `✅ *¡Todas las cuentas al día!*`;
    }

    navigator.clipboard.writeText(msg);
    setCopiedNotification(true);
    setTimeout(() => setCopiedNotification(false), 2500);
  };

  return (
    <div className="min-h-screen bg-black text-[#f2f2f7] font-sans flex flex-col pb-28 antialiased selection:bg-[#0a84ff]/30">
      {/* 1. iOS HEADER CON BOTÓN DE ÚLTIMOS 5 DESPACHOS */}
      <header className="px-5 pt-5 pb-2 sticky top-0 bg-black/80 backdrop-blur-2xl z-20 border-b border-white/5">
        <div className="max-w-lg mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-extrabold tracking-tight text-white">
            {activeTab === "pos" && "Venta"}
            {activeTab === "cuentas" && "Cuentas"}
            {activeTab === "ventas" && "Resumen"}
            {activeTab === "config" && "Ajustes"}
          </h1>

          <div className="flex items-center gap-2">
            {/* Botón Acceso Rápido Últimos 5 Despachos */}
            <button
              onClick={() => {
                hapticFeedback("add");
                setIsRecentModalOpen(true);
              }}
              className="p-2 rounded-full bg-[#1c1c1e] text-[#0a84ff] border border-white/5 active:scale-95 transition-all flex items-center gap-1 text-xs font-semibold"
              title="Últimos 5 Despachos"
            >
              <Clock size={16} />
              <span className="text-[11px] pr-0.5">Últimos</span>
            </button>

            {editingOrderId && (
              <span className="text-[11px] bg-[#ff9f0a]/15 text-[#ff9f0a] border border-[#ff9f0a]/30 font-semibold px-2.5 py-1 rounded-full">
                Editando
              </span>
            )}
          </div>
        </div>
      </header>

      {/* --- VISTA 1: POS / VENTA --- */}
      {activeTab === "pos" && (
        <main className="flex-1 px-4 pt-3 max-w-lg mx-auto w-full space-y-4">
          {/* SELECTOR DE EQUIPOS */}
          <section>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8e8e93] px-2 mb-2">
              <span>Equipo en Cancha</span>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
              {activeTeams.map((team) => {
                const isSelected = selectedTeam === team.name;
                const isTransfer = team.name === "Transferencias";

                return (
                  <button
                    key={team.id || team.name}
                    onClick={() => {
                      hapticFeedback("add");
                      setSelectedTeam((prev) =>
                        prev === team.name ? "" : team.name
                      );
                    }}
                    className={`px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all shrink-0 border active:scale-[0.98] ${
                      isSelected
                        ? isTransfer
                          ? "bg-[#bf5af2] border-[#bf5af2] text-white shadow-md"
                          : "bg-[#0a84ff] border-[#0a84ff] text-white shadow-md"
                        : "bg-[#1c1c1e] border-white/5 text-[#8e8e93] hover:text-white"
                    }`}
                  >
                    {team.name}
                  </button>
                );
              })}
            </div>
          </section>

          {selectedTeam !== "Transferencias" ? (
            <>
              {/* LISTA DE PRODUCTOS */}
              <div className="bg-[#1c1c1e] rounded-3xl overflow-hidden divide-y divide-white/5 border border-white/5 shadow-xl">
                {activeProducts.map((prod) => {
                  const unitsInCart = cartUnitsCount[prod.id] || 0;

                  return (
                    <div
                      key={prod.id}
                      className="p-3.5 flex items-center justify-between hover:bg-[#2c2c2e]/40 transition-colors"
                    >
                      <div className="flex-1 mr-2">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-white">
                            {prod.name}
                          </span>
                          {unitsInCart > 0 && (
                            <span className="text-[10px] bg-[#0a84ff]/20 text-[#0a84ff] border border-[#0a84ff]/30 font-bold px-2 py-0.5 rounded-full font-mono">
                              {formatUnitsForDisplay(prod.id, unitsInCart)}
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-[#8e8e93] font-mono">
                          {formatGs(prod.unitPrice)} un{" "}
                          {prod.packSize > 1 &&
                            `• ${formatGs(prod.packPrice)} pack`}
                        </span>
                      </div>

                      {/* Botones de acción */}
                      <div className="flex items-center gap-1.5 shrink-0">
                        {prod.packSize > 1 && (
                          <button
                            onClick={() => addToCart(prod.id, prod.packSize)}
                            className="bg-[#2c2c2e] hover:bg-[#3a3a3c] active:scale-[0.96] text-[#f2f2f7] text-xs font-semibold px-3 py-2 rounded-xl transition-all border border-white/5"
                          >
                            Pack ({prod.packSize})
                          </button>
                        )}
                        <button
                          onClick={() => addToCart(prod.id, 1)}
                          className="bg-[#0a84ff] hover:bg-[#0071e3] active:scale-[0.96] text-white text-xs font-bold px-3.5 py-2 rounded-xl transition-all shadow-sm flex items-center gap-1"
                        >
                          <Plus size={14} /> 1 un
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Botón concepto extra */}
              <div className="bg-[#1c1c1e] rounded-2xl overflow-hidden border border-white/5">
                <button
                  onClick={() => setIsCustomModalOpen(true)}
                  className="w-full p-3.5 flex items-center justify-between text-xs text-[#0a84ff] font-semibold hover:bg-[#2c2c2e]/40 transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <Plus size={16} /> Añadir concepto extra o alquiler
                  </span>
                  <ChevronRight size={15} className="text-[#8e8e93]" />
                </button>
              </div>
            </>
          ) : (
            <div className="bg-[#1c1c1e] rounded-3xl p-5 border border-white/5 space-y-4">
              <div className="flex items-center gap-2.5 text-[#bf5af2] pb-2 border-b border-white/5">
                <ArrowRightLeft size={18} />
                <span className="text-xs font-bold text-white uppercase tracking-wider">
                  Transferencia Bancaria
                </span>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-[11px] text-[#8e8e93] font-semibold mb-1">
                    Concepto / Motivo
                  </label>
                  <input
                    type="text"
                    className="w-full bg-[#2c2c2e] text-white rounded-xl p-3 text-xs focus:outline-none focus:ring-1 focus:ring-[#bf5af2]"
                    placeholder="Ej. Pago cancha torneo"
                    value={transferData.name}
                    onChange={(e) =>
                      setTransferData({ ...transferData, name: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#8e8e93] font-semibold mb-1">
                    Monto (Gs.)
                  </label>
                  <input
                    type="number"
                    className="w-full bg-[#2c2c2e] text-white rounded-xl p-3 text-sm font-mono focus:outline-none focus:ring-1 focus:ring-[#bf5af2]"
                    placeholder="Ej. 150000"
                    value={transferData.price}
                    onChange={(e) =>
                      setTransferData({
                        ...transferData,
                        price: e.target.value,
                      })
                    }
                  />
                </div>
                <button
                  onClick={() => {
                    addTransferItem();
                    setIsCartModalOpen(true);
                  }}
                  disabled={!transferData.name.trim() || !transferData.price}
                  className="w-full bg-[#bf5af2] hover:bg-[#af52de] active:scale-[0.98] disabled:opacity-40 text-white py-3.5 rounded-2xl font-bold text-xs transition-all shadow-md mt-1"
                >
                  Agregar al Pedido
                </button>
              </div>
            </div>
          )}

          {/* BARRA FLOTANTE DE PAGO */}
          {cart.length > 0 && (
            <div className="fixed bottom-24 left-0 right-0 px-4 z-30 pointer-events-none">
              <div className="max-w-lg mx-auto pointer-events-auto">
                <button
                  onClick={() => setIsCartModalOpen(true)}
                  className="w-full bg-[#1c1c1e]/90 backdrop-blur-2xl border border-white/10 active:scale-[0.98] text-white p-3.5 rounded-2xl shadow-2xl flex items-center justify-between transition-all"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-[#0a84ff] text-white font-mono font-bold text-xs flex items-center justify-center">
                      {totalCartItemsCount}
                    </span>
                    <span className="font-mono font-bold text-sm">
                      {formatGs(cartTotal)}
                    </span>
                  </div>

                  <span className="font-bold text-xs text-[#0a84ff] flex items-center gap-1">
                    Ver Pedido <ArrowRight size={14} />
                  </span>
                </button>
              </div>
            </div>
          )}
        </main>
      )}

      {/* --- VISTA 2: CUENTAS CONSOLIDADAS POR EQUIPO --- */}
      {activeTab === "cuentas" && (
        <main className="flex-1 px-4 pt-3 max-w-lg mx-auto w-full space-y-4">
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8e8e93]"
              size={14}
            />
            <input
              type="text"
              placeholder="Buscar por equipo..."
              value={searchTeam}
              onChange={(e) => setSearchTeam(e.target.value)}
              className="w-full bg-[#1c1c1e] text-white rounded-2xl pl-9 pr-3 py-2.5 text-xs focus:outline-none border border-white/5"
            />
          </div>

          {sortedDateKeys.length === 0 ? (
            <div className="text-center text-[#8e8e93] my-16 py-10 bg-[#1c1c1e] rounded-3xl border border-white/5">
              <ShieldCheck size={36} className="mx-auto mb-2 text-[#30d158]" />
              <p className="text-sm font-bold text-white">
                Todas las cuentas al día
              </p>
              <p className="text-xs text-[#8e8e93] mt-0.5">
                No hay cobros pendientes.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {sortedDateKeys.map((dateKey) => {
                const dateTeams = groupedByDate[dateKey];
                const isDateExpanded = expandedDates[dateKey];
                const dateTotal = Object.values(dateTeams)
                  .flat()
                  .reduce((sum, o) => sum + (o.total - (o.amountPaid || 0)), 0);

                return (
                  <div key={dateKey} className="space-y-1.5">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8e8e93] px-3 flex justify-between items-center">
                      <span>{formatDisplayDate(dateKey)}</span>
                      <span className="font-mono text-[#ff9f0a] font-bold">
                        {formatGs(dateTotal)}
                      </span>
                    </div>

                    <div className="bg-[#1c1c1e] rounded-3xl overflow-hidden divide-y divide-white/5 border border-white/5 shadow-lg">
                      {Object.entries(dateTeams).map(([team, orders]) => {
                        const teamKey = `${dateKey}-${team}`;
                        const isTeamExpanded = expandedTeams[teamKey];
                        const teamTotalBalance = orders.reduce(
                          (s, o) => s + (o.total - (o.amountPaid || 0)),
                          0
                        );
                        const teamTotalPaid = orders.reduce(
                          (s, o) => s + (o.amountPaid || 0),
                          0
                        );
                        const isTransferTeam = team === "Transferencias";

                        const consolidatedItems = consolidateTeamItems(orders);

                        return (
                          <div key={teamKey}>
                            <button
                              onClick={() =>
                                setExpandedTeams((p) => ({
                                  ...p,
                                  [teamKey]: !p[teamKey],
                                }))
                              }
                              className="w-full p-3.5 flex justify-between items-center hover:bg-[#2c2c2e]/40 transition-colors"
                            >
                              <div className="text-left flex items-center gap-2">
                                <span
                                  className={`text-sm font-semibold ${
                                    isTransferTeam
                                      ? "text-[#bf5af2]"
                                      : "text-white"
                                  }`}
                                >
                                  {team}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-mono font-bold text-white">
                                  {formatGs(teamTotalBalance)}
                                </span>
                                <ChevronRight
                                  size={14}
                                  className={`text-[#8e8e93] transition-transform ${
                                    isTeamExpanded ? "rotate-90" : ""
                                  }`}
                                />
                              </div>
                            </button>

                            {/* CUENTA CONSOLIDADA */}
                            {isTeamExpanded && (
                              <div className="p-3.5 bg-[#161618] border-t border-white/5 space-y-3">
                                <div className="bg-[#1c1c1e] rounded-2xl p-4 space-y-3 border border-white/5">
                                  <div className="flex justify-between items-baseline border-b border-white/5 pb-2">
                                    <span className="text-xs font-bold text-white uppercase tracking-wider">
                                      Detalle Acumulado
                                    </span>
                                    <div className="text-right font-mono">
                                      {teamTotalPaid > 0 ? (
                                        <>
                                          <span className="block text-[11px] text-[#8e8e93]">
                                            Abonado: {formatGs(teamTotalPaid)}
                                          </span>
                                          <span className="block font-bold text-sm text-[#ff9f0a]">
                                            Resta: {formatGs(teamTotalBalance)}
                                          </span>
                                        </>
                                      ) : (
                                        <span className="font-bold text-sm text-white">
                                          {formatGs(teamTotalBalance)}
                                        </span>
                                      )}
                                    </div>
                                  </div>

                                  <ul className="text-xs space-y-2 text-[#d1d1d6]">
                                    {consolidatedItems.map((item, idx) => (
                                      <li
                                        key={idx}
                                        className="flex justify-between items-center border-b border-white/5 pb-1 last:border-0 last:pb-0"
                                      >
                                        <div>
                                          <span className="font-medium text-white block">
                                            {item.name}
                                          </span>
                                          <span className="text-[#8e8e93] text-[11px] font-mono">
                                            {item.isCustom || item.isTransfer
                                              ? `${item.units} un`
                                              : formatUnitsForDisplay(
                                                  item.baseId,
                                                  item.units
                                                )}
                                          </span>
                                        </div>
                                        <span className="font-mono text-white font-semibold">
                                          {formatGs(item.subtotal)}
                                        </span>
                                      </li>
                                    ))}
                                  </ul>

                                  {/* BOTONES DE ACCIÓN */}
                                  <div className="flex justify-end items-center gap-2 pt-2 border-t border-white/5">
                                    {!isTransferTeam && (
                                      <button
                                        onClick={() => {
                                          setTeamToAbonar({
                                            teamName: team,
                                            orders,
                                            totalDebt: teamTotalBalance,
                                            totalPaid: teamTotalPaid,
                                          });
                                          setIsPartialModalOpen(true);
                                        }}
                                        className="text-xs text-[#ff9f0a] px-3.5 py-2 rounded-xl bg-[#3d2402] font-semibold active:scale-95 transition-all"
                                      >
                                        Abonar
                                      </button>
                                    )}

                                    <button
                                      onClick={() =>
                                        deleteTeamOrdersPermanently(
                                          orders,
                                          team
                                        )
                                      }
                                      className="text-xs text-[#ff453a] px-3.5 py-2 rounded-xl bg-[#ff453a]/10 hover:bg-[#ff453a]/20 font-semibold active:scale-95 transition-all"
                                    >
                                      Borrar
                                    </button>

                                    <button
                                      onClick={() => markTeamAsPaid(orders)}
                                      disabled={isProcessing}
                                      className="text-xs text-[#30d158] font-bold px-4 py-2 rounded-xl bg-[#0a3818] active:scale-95 transition-all"
                                    >
                                      Cobrar
                                    </button>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      )}

      {/* --- VISTA 3: RESUMEN / BALANCE --- */}
      {activeTab === "ventas" && (
        <main className="flex-1 px-4 pt-3 max-w-lg mx-auto w-full space-y-4">
          {copiedNotification && (
            <div className="fixed top-4 right-4 z-50 bg-[#30d158] text-black px-4 py-2.5 rounded-2xl text-xs font-bold shadow-lg">
              Texto copiado
            </div>
          )}

          <div className="flex justify-end gap-2">
            <button
              onClick={downloadReportImage}
              className="text-xs text-[#0a84ff] font-semibold px-3 py-1.5 rounded-xl bg-[#1c1c1e] border border-white/5"
            >
              Imagen
            </button>
            <button
              onClick={copyReportText}
              className="text-xs text-[#0a84ff] font-semibold px-3 py-1.5 rounded-xl bg-[#1c1c1e] border border-white/5"
            >
              Copiar
            </button>
          </div>

          {/* Tarjeta Única: Total Registrado */}
          <div className="bg-[#1c1c1e] p-4 rounded-2xl text-center border border-white/5">
            <span className="block text-[11px] font-semibold text-[#8e8e93] uppercase tracking-wider mb-1">
              Total Registrado
            </span>
            <span className="text-xl font-bold font-mono text-white">
              {formatGs(dailyReport.totals.revenue)}
            </span>
          </div>

          {/* Acciones de Cierre */}
          <div className="bg-[#1c1c1e] rounded-3xl overflow-hidden divide-y divide-white/5 border border-white/5">
            <button
              onClick={() => setIsHistoryModalOpen(true)}
              className="w-full p-4 flex justify-between items-center text-xs font-semibold text-white hover:bg-[#2c2c2e]/40 transition-colors"
            >
              <span>Ver Cierres Anteriores</span>
              <ChevronRight size={15} className="text-[#8e8e93]" />
            </button>

            <button
              onClick={handleCerrarJornada}
              disabled={isProcessing}
              className="w-full p-4 flex justify-between items-center text-xs font-semibold text-[#ff453a] hover:bg-[#2c2c2e]/40 transition-colors"
            >
              <span>Cerrar Jornada Actual</span>
              <Archive size={15} />
            </button>
          </div>

          {/* Desglose de Bebidas */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8e8e93] px-3">
              Desglose de Bebidas Salidas
            </div>

            <div className="bg-[#1c1c1e] rounded-3xl overflow-hidden divide-y divide-white/5 border border-white/5">
              {dailyReport.productSales.length === 0 ? (
                <div className="p-4 text-center text-xs text-[#8e8e93]">
                  Sin ventas registradas.
                </div>
              ) : (
                dailyReport.productSales.map((stat) => (
                  <div
                    key={stat.baseId}
                    className="p-3.5 flex justify-between items-center text-xs"
                  >
                    <span className="text-white font-medium">
                      {stat.name} (
                      {formatUnitsForDisplay(stat.baseId, stat.units)})
                    </span>
                    <span className="font-mono text-[#8e8e93] font-semibold">
                      {formatGs(stat.revenue)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </main>
      )}

      {/* --- VISTA 4: AJUSTES --- */}
      {activeTab === "config" && (
        <main className="flex-1 px-4 pt-3 max-w-lg mx-auto w-full space-y-4">
          <div className="space-y-1.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8e8e93] px-3 flex justify-between items-center">
              <span>Productos y Precios</span>
              <button
                onClick={() => {
                  setProductForm({
                    id: "",
                    name: "",
                    packSize: 12,
                    packPrice: "",
                    unitPrice: "",
                    active: true,
                  });
                  setIsProductModalOpen(true);
                }}
                className="text-[#0a84ff] font-semibold lowercase"
              >
                + nuevo
              </button>
            </div>

            <div className="bg-[#1c1c1e] rounded-3xl overflow-hidden divide-y divide-white/5 border border-white/5">
              {productsList.map((prod) => (
                <div
                  key={prod.id}
                  className="p-3.5 flex justify-between items-center text-xs"
                >
                  <div>
                    <span
                      className={`font-semibold ${
                        prod.active
                          ? "text-white"
                          : "text-[#8e8e93] line-through"
                      }`}
                    >
                      {prod.name}
                    </span>
                    <span className="block text-[11px] text-[#8e8e93] font-mono mt-0.5">
                      Un: {formatGs(prod.unitPrice)} • Pack:{" "}
                      {formatGs(prod.packPrice)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => toggleProductActive(prod.id)}>
                      {prod.active ? (
                        <ToggleRight size={24} className="text-[#30d158]" />
                      ) : (
                        <ToggleLeft size={24} className="text-[#636366]" />
                      )}
                    </button>
                    <button
                      onClick={() => {
                        setProductForm({ ...prod });
                        setIsProductModalOpen(true);
                      }}
                      className="text-[#0a84ff] p-1"
                    >
                      <Edit2 size={14} />
                    </button>
                    <button
                      onClick={() => deleteProduct(prod.id, prod.name)}
                      className="text-[#ff453a] p-1"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8e8e93] px-3">
              Equipos del Torneo
            </div>

            <div className="bg-[#1c1c1e] rounded-2xl p-2 flex gap-2 border border-white/5">
              <input
                type="text"
                placeholder="Nuevo equipo..."
                value={newTeamInput}
                onChange={(e) => setNewTeamInput(e.target.value)}
                className="flex-1 bg-transparent text-white px-2 py-1 text-xs focus:outline-none"
              />
              <button
                onClick={handleAddTeam}
                className="bg-[#0a84ff] text-white px-3.5 py-1.5 rounded-xl text-xs font-bold"
              >
                Añadir
              </button>
            </div>

            <div className="bg-[#1c1c1e] rounded-3xl overflow-hidden divide-y divide-white/5 border border-white/5">
              {teamsList.map((team) => (
                <div
                  key={team.id || team.name}
                  className="p-3.5 flex justify-between items-center text-xs"
                >
                  <div>
                    <span
                      className={`font-medium ${
                        team.active
                          ? "text-white"
                          : "text-[#8e8e93] line-through"
                      }`}
                    >
                      {team.name}
                    </span>
                    {!team.active && (
                      <span className="text-[10px] text-[#8e8e93] block font-mono">
                        Desactivado
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {team.name !== "Transferencias" && (
                      <button onClick={() => toggleTeamActive(team.id)}>
                        {team.active ? (
                          <ToggleRight size={24} className="text-[#30d158]" />
                        ) : (
                          <ToggleLeft size={24} className="text-[#636366]" />
                        )}
                      </button>
                    )}

                    {team.name !== "Transferencias" && (
                      <button
                        onClick={() => {
                          setTeamForm({ ...team });
                          setIsEditTeamModalOpen(true);
                        }}
                        className="text-[#0a84ff] p-1"
                      >
                        <Edit2 size={14} />
                      </button>
                    )}

                    {team.name !== "Transferencias" && (
                      <button
                        onClick={() => handleDeleteTeam(team)}
                        className="text-[#ff453a] p-1"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>
      )}

      {/* 2. HOJA DE PEDIDO (APPLE BOTTOM SHEET) */}
      {isCartModalOpen && (
        <div className="fixed inset-0 bg-black/70 flex items-end justify-center z-50 p-0 backdrop-blur-xs">
          <div className="bg-[#1c1c1e] border-t border-white/10 rounded-t-[32px] w-full max-w-lg max-h-[85vh] flex flex-col shadow-2xl animate-slide-up">
            <div className="w-10 h-1 bg-white/20 rounded-full mx-auto mt-3 mb-2" />

            <div className="px-5 py-2.5 border-b border-white/5 flex justify-between items-center">
              <div>
                <span className="text-[10px] text-[#8e8e93] uppercase font-bold block">
                  Cuenta
                </span>
                <span className="text-base font-bold text-white">
                  {selectedTeam || "Sin equipo"}
                </span>
              </div>

              <div className="flex items-center gap-3">
                {cart.length > 0 && (
                  <button
                    onClick={() => {
                      hapticFeedback("remove");
                      setCart([]);
                      setIsCartModalOpen(false);
                    }}
                    className="text-xs text-[#ff453a] font-semibold hover:opacity-80"
                  >
                    Vaciar Todo
                  </button>
                )}
                <button
                  onClick={() => setIsCartModalOpen(false)}
                  className="p-1.5 text-[#8e8e93] hover:text-white"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              <div className="bg-[#2c2c2e] rounded-2xl overflow-hidden divide-y divide-white/5">
                {cartWithSubtotals.map((item, idx) => (
                  <div
                    key={item.id || item.baseId || idx}
                    className="p-3.5 flex items-center justify-between"
                  >
                    <div>
                      <span className="text-xs font-semibold text-white block">
                        {item.name}
                      </span>
                      <span className="text-[11px] text-[#8e8e93] font-mono">
                        {item.isCustom || item.isTransfer
                          ? `${item.units} un`
                          : formatUnitsForDisplay(item.baseId, item.units)}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      {!item.isTransfer && (
                        <div className="flex items-center gap-1 bg-[#1c1c1e] p-1 rounded-xl">
                          <button
                            onClick={() =>
                              updateQuantity(
                                item.isCustom ? item.id : item.baseId,
                                item.isCustom,
                                -1
                              )
                            }
                            className="p-1 text-[#8e8e93]"
                          >
                            <Minus size={12} />
                          </button>
                          <span className="w-5 text-center font-mono text-xs font-bold">
                            {item.units}
                          </span>
                          <button
                            onClick={() =>
                              updateQuantity(
                                item.isCustom ? item.id : item.baseId,
                                item.isCustom,
                                1
                              )
                            }
                            className="p-1 text-[#8e8e93]"
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                      )}
                      <span className="font-mono font-bold text-xs text-white w-20 text-right">
                        {formatGs(item.subtotal)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-5 bg-[#161618] border-t border-white/5 rounded-b-[32px]">
              <div className="flex justify-between items-baseline mb-3.5">
                <span className="text-xs text-[#8e8e93] uppercase font-bold">
                  Total a Registrar
                </span>
                <span className="text-2xl font-extrabold font-mono text-white">
                  {formatGs(cartTotal)}
                </span>
              </div>

              <button
                onClick={handleSaveOrder}
                disabled={cart.length === 0 || isProcessing}
                className="w-full bg-[#0a84ff] hover:bg-[#0071e3] active:scale-[0.98] disabled:opacity-40 text-white py-4 rounded-2xl font-bold text-xs transition-all shadow-lg"
              >
                {editingOrderId ? "Actualizar Cuenta" : "Confirmar Pedido"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. MODAL NATIVO iOS: ÚLTIMOS 5 DESPACHOS */}
      {isRecentModalOpen && (
        <div className="fixed inset-0 bg-black/70 flex items-end justify-center z-50 p-0 backdrop-blur-xs">
          <div className="bg-[#1c1c1e] border-t border-white/10 rounded-t-[32px] w-full max-w-lg max-h-[85vh] flex flex-col shadow-2xl animate-slide-up">
            <div className="w-10 h-1 bg-white/20 rounded-full mx-auto mt-3 mb-2" />

            <div className="px-5 py-2.5 border-b border-white/5 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Clock size={16} className="text-[#0a84ff]" />
                <span className="text-base font-bold text-white">
                  Últimos 5 Despachos
                </span>
              </div>
              <button
                onClick={() => setIsRecentModalOpen(false)}
                className="p-1.5 text-[#8e8e93] hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
              {recentOrdersList.length === 0 ? (
                <div className="p-8 text-center text-xs text-[#8e8e93]">
                  No hay despachos registrados aún.
                </div>
              ) : (
                recentOrdersList.map((order) => (
                  <div
                    key={order.id}
                    className="bg-[#2c2c2e] rounded-2xl p-3.5 border border-white/5 space-y-1.5"
                  >
                    <div className="flex justify-between items-center border-b border-white/5 pb-1 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white">
                          {order.team}
                        </span>
                        <span className="text-[10px] text-[#8e8e93] font-mono">
                          {new Date(order.timestamp).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                      <span className="font-mono font-bold text-white">
                        {formatGs(order.total)}
                      </span>
                    </div>

                    <ul className="text-xs space-y-0.5 text-[#d1d1d6]">
                      {order.items.map((item, idx) => (
                        <li
                          key={idx}
                          className="flex justify-between text-[11px]"
                        >
                          <span>
                            • {item.name}{" "}
                            <span className="text-[#8e8e93]">
                              (
                              {item.isCustom || item.isTransfer
                                ? `${item.units} un`
                                : formatUnitsForDisplay(
                                    item.baseId,
                                    item.units
                                  )}
                              )
                            </span>
                          </span>
                          <span className="font-mono text-[#8e8e93]">
                            {formatGs(item.subtotal)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))
              )}
            </div>

            <div className="p-4 bg-[#161618] border-t border-white/5 rounded-b-[32px]">
              <button
                onClick={() => setIsRecentModalOpen(false)}
                className="w-full bg-[#2c2c2e] text-white py-3 rounded-2xl font-bold text-xs"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. MODAL NATIVO iOS: ACTION SHEET REEMPLAZANDO WINDOW.CONFIRM */}
      {actionSheet.isOpen && (
        <div className="fixed inset-0 bg-black/70 flex items-end justify-center z-50 p-4 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-sm space-y-2 pb-2">
            {/* Tarjeta de Acción */}
            <div className="bg-[#1c1c1e] rounded-2xl overflow-hidden border border-white/10 shadow-2xl text-center">
              <div className="p-4 border-b border-white/5">
                <h4 className="text-sm font-bold text-white">
                  {actionSheet.title}
                </h4>
                {actionSheet.message && (
                  <p className="text-xs text-[#8e8e93] mt-1 leading-relaxed">
                    {actionSheet.message}
                  </p>
                )}
              </div>

              <button
                onClick={() => {
                  const confirmCb = actionSheet.onConfirm;
                  closeActionSheet();
                  if (confirmCb) confirmCb();
                }}
                className={`w-full py-3.5 text-sm font-bold active:bg-white/5 transition-colors ${
                  actionSheet.isDestructive
                    ? "text-[#ff453a]"
                    : "text-[#0a84ff]"
                }`}
              >
                {actionSheet.confirmText}
              </button>
            </div>

            {/* Botón Cancelar Separado */}
            <button
              onClick={closeActionSheet}
              className="w-full bg-[#1c1c1e] text-[#0a84ff] py-3.5 rounded-2xl font-bold text-sm active:bg-white/5 transition-colors border border-white/10 shadow-lg"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* --- MODAL EDITAR EQUIPO --- */}
      {isEditTeamModalOpen && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50 backdrop-blur-xs">
          <div className="bg-[#1c1c1e] border border-white/10 rounded-3xl p-5 w-full max-w-xs shadow-2xl">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-sm font-bold text-white">Editar Equipo</h3>
              <button
                onClick={() => setIsEditTeamModalOpen(false)}
                className="p-1 text-[#8e8e93]"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <input
                type="text"
                className="w-full bg-[#2c2c2e] text-white rounded-xl p-3 focus:outline-none"
                placeholder="Nombre del equipo..."
                value={teamForm.name}
                onChange={(e) =>
                  setTeamForm({ ...teamForm, name: e.target.value })
                }
                autoFocus
              />
              <button
                onClick={handleSaveTeamForm}
                className="w-full bg-[#0a84ff] text-white py-3 rounded-xl font-bold text-xs mt-1"
              >
                Guardar Cambios
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- MODAL HISTORIAL DE CIERRES --- */}
      {isHistoryModalOpen && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50 backdrop-blur-xs">
          <div className="bg-[#1c1c1e] border border-white/10 rounded-3xl p-5 w-full max-w-md max-h-[80vh] flex flex-col shadow-2xl">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-sm font-bold text-white">
                Historial de Cierres
              </h3>
              <button
                onClick={() => setIsHistoryModalOpen(false)}
                className="p-1 text-[#8e8e93] hover:text-white"
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
              {closures.length === 0 ? (
                <p className="text-xs text-[#8e8e93] text-center py-8">
                  Sin cierres archivados.
                </p>
              ) : (
                closures.map((c) => {
                  const debts = getClosureTeamDebts(c);

                  return (
                    <div
                      key={c.id}
                      className="bg-[#2c2c2e] rounded-2xl p-3.5 space-y-2 border border-white/5"
                    >
                      <div className="flex justify-between items-center text-xs font-bold border-b border-white/5 pb-1.5">
                        <span className="text-white">
                          {new Date(c.closedAt).toLocaleDateString("es-PY", {
                            day: "2-digit",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                        <span className="text-white font-mono">
                          {formatGs(c.totals.revenue)}
                        </span>
                      </div>

                      {debts.length > 0 && (
                        <div className="bg-[#1c1c1e] p-2.5 rounded-xl text-[11px] font-mono space-y-1">
                          <span className="text-[10px] font-bold text-[#ff9f0a] block font-sans uppercase">
                            Saldos pendientes:
                          </span>
                          {debts.map(([teamName, bal]) => (
                            <div
                              key={teamName}
                              className="flex justify-between text-[#d1d1d6]"
                            >
                              <span>• {teamName}</span>
                              <span className="text-[#ff9f0a] font-bold">
                                {formatGs(bal)}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* --- MODAL ÍTEM EXTRA --- */}
      {isCustomModalOpen && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50 backdrop-blur-xs">
          <div className="bg-[#1c1c1e] border border-white/10 rounded-3xl p-5 w-full max-w-xs shadow-2xl">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-sm font-bold text-white">Concepto Extra</h3>
              <button
                onClick={() => setIsCustomModalOpen(false)}
                className="p-1 text-[#8e8e93]"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <input
                type="text"
                className="w-full bg-[#2c2c2e] text-white rounded-xl p-3 focus:outline-none"
                placeholder="Nombre del concepto..."
                value={customItem.name}
                onChange={(e) =>
                  setCustomItem({ ...customItem, name: e.target.value })
                }
              />
              <input
                type="number"
                className="w-full bg-[#2c2c2e] text-white rounded-xl p-3 font-mono focus:outline-none"
                placeholder="Precio en Gs..."
                value={customItem.price}
                onChange={(e) =>
                  setCustomItem({ ...customItem, price: e.target.value })
                }
              />
              <button
                onClick={addCustomItem}
                disabled={!customItem.name.trim() || !customItem.price}
                className="w-full bg-[#0a84ff] text-white py-3 rounded-xl font-bold text-xs mt-1"
              >
                Añadir
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- MODAL PAGO PARCIAL / ABONO DE EQUIPO --- */}
      {isPartialModalOpen && teamToAbonar && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50 backdrop-blur-xs">
          <div className="bg-[#1c1c1e] border border-white/10 rounded-3xl p-5 w-full max-w-xs shadow-2xl">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-sm font-bold text-white">
                Abono: {teamToAbonar.teamName}
              </h3>
              <button
                onClick={() => {
                  setIsPartialModalOpen(false);
                  setPartialAmount("");
                  setTeamToAbonar(null);
                }}
                className="p-1 text-[#8e8e93]"
              >
                <X size={16} />
              </button>
            </div>

            <div className="bg-[#2c2c2e] rounded-2xl p-3 mb-3 text-xs font-mono flex justify-between text-[#8e8e93]">
              <span>Resta pagar:</span>
              <span className="font-bold text-[#ff9f0a]">
                {formatGs(teamToAbonar.totalDebt)}
              </span>
            </div>

            <div className="space-y-3">
              <input
                type="number"
                className="w-full bg-[#2c2c2e] text-white rounded-xl p-3 font-mono text-sm focus:outline-none"
                placeholder="Monto a entregar..."
                value={partialAmount}
                onChange={(e) => setPartialAmount(e.target.value)}
                autoFocus
              />

              <div className="grid grid-cols-2 gap-1.5">
                {[20000, 50000].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => {
                      hapticFeedback("add");
                      setPartialAmount(String(val));
                    }}
                    className="bg-[#2c2c2e] text-[#f2f2f7] text-xs font-mono py-1.5 rounded-xl border border-white/5"
                  >
                    +{formatGs(val).replace("Gs. ", "")}
                  </button>
                ))}
              </div>

              <button
                onClick={handlePartialPayment}
                disabled={
                  !partialAmount ||
                  parseInt(partialAmount, 10) <= 0 ||
                  isProcessing
                }
                className="w-full bg-[#30d158] text-black py-3 rounded-xl font-bold text-xs mt-1"
              >
                Guardar Abono
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- MODAL EDITAR / CREAR PRODUCTO --- */}
      {isProductModalOpen && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50 backdrop-blur-xs">
          <div className="bg-[#1c1c1e] border border-white/10 rounded-3xl p-5 w-full max-w-xs shadow-2xl">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-sm font-bold text-white">
                {productForm.id ? "Editar Producto" : "Nuevo Producto"}
              </h3>
              <button
                onClick={() => setIsProductModalOpen(false)}
                className="p-1 text-[#8e8e93]"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <input
                type="text"
                className="w-full bg-[#2c2c2e] text-white rounded-xl p-2.5 focus:outline-none"
                placeholder="Nombre del producto..."
                value={productForm.name}
                onChange={(e) =>
                  setProductForm({ ...productForm, name: e.target.value })
                }
              />

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  className="w-full bg-[#2c2c2e] text-white rounded-xl p-2.5 font-mono"
                  placeholder="Unidades/pack"
                  value={productForm.packSize}
                  onChange={(e) =>
                    setProductForm({ ...productForm, packSize: e.target.value })
                  }
                />
                <input
                  type="number"
                  className="w-full bg-[#2c2c2e] text-white rounded-xl p-2.5 font-mono"
                  placeholder="Precio un."
                  value={productForm.unitPrice}
                  onChange={(e) =>
                    setProductForm({
                      ...productForm,
                      unitPrice: e.target.value,
                    })
                  }
                />
              </div>

              <input
                type="number"
                className="w-full bg-[#2c2c2e] text-white rounded-xl p-2.5 font-mono"
                placeholder="Precio pack"
                value={productForm.packPrice}
                onChange={(e) =>
                  setProductForm({ ...productForm, packPrice: e.target.value })
                }
              />

              <button
                onClick={handleSaveProductForm}
                className="w-full bg-[#0a84ff] text-white py-3 rounded-xl font-bold text-xs mt-1"
              >
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. BARRA FLOTANTE DE PESTAÑAS (iOS FLOATING ISLAND TAB BAR) */}
      <nav className="fixed bottom-4 left-4 right-4 max-w-sm mx-auto bg-[#1c1c1e]/85 backdrop-blur-2xl rounded-full border border-white/10 shadow-2xl p-1.5 flex justify-around items-center z-40">
        <button
          onClick={() => {
            hapticFeedback("add");
            setActiveTab("pos");
          }}
          className={`flex flex-col items-center justify-center p-2 rounded-full flex-1 transition-all active:scale-95 ${
            activeTab === "pos" ? "text-[#0a84ff] font-bold" : "text-[#8e8e93]"
          }`}
        >
          <ShoppingCart size={19} />
          <span className="text-[10px] mt-0.5 font-medium">Venta</span>
        </button>

        <button
          onClick={() => {
            hapticFeedback("add");
            setActiveTab("cuentas");
          }}
          className={`flex flex-col items-center justify-center p-2 rounded-full flex-1 relative transition-all active:scale-95 ${
            activeTab === "cuentas"
              ? "text-[#0a84ff] font-bold"
              : "text-[#8e8e93]"
          }`}
        >
          <Receipt size={19} />
          <span className="text-[10px] mt-0.5 font-medium">Cuentas</span>
          {pendingOrders.length > 0 && (
            <span className="absolute top-1 right-5 bg-[#ff9f0a] text-black text-[9px] font-black rounded-full h-3.5 w-3.5 flex items-center justify-center">
              {pendingOrders.length}
            </span>
          )}
        </button>

        <button
          onClick={() => {
            hapticFeedback("add");
            setActiveTab("ventas");
          }}
          className={`flex flex-col items-center justify-center p-2 rounded-full flex-1 transition-all active:scale-95 ${
            activeTab === "ventas"
              ? "text-[#0a84ff] font-bold"
              : "text-[#8e8e93]"
          }`}
        >
          <BarChart3 size={19} />
          <span className="text-[10px] mt-0.5 font-medium">Resumen</span>
        </button>

        <button
          onClick={() => {
            hapticFeedback("add");
            setActiveTab("config");
          }}
          className={`flex flex-col items-center justify-center p-2 rounded-full flex-1 transition-all active:scale-95 ${
            activeTab === "config"
              ? "text-[#0a84ff] font-bold"
              : "text-[#8e8e93]"
          }`}
        >
          <Settings size={19} />
          <span className="text-[10px] mt-0.5 font-medium">Ajustes</span>
        </button>
      </nav>
    </div>
  );
}
