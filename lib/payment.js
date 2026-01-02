const axios = require("axios");
const qs = require("qs");
const crypto = require("crypto");

const APIGATEWAY_ORKUT = "https://orkut-sand.vercel.app/orderkuota";
const ATL_BASE = "https://atlantich2h.com";
const DUITKU_BASE = "https://passport.duitku.com/webapi/api/merchant"; 
const PAKASIR_BASE = "https://app.pakasir.com/api"; // Base URL Pakasir

const toRupiah = (angka) => {
  return Number(angka).toLocaleString("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0
  }).replace("IDR", "Rp").trim();
};

function generateReffId() {
  const rand = Math.random().toString(36).slice(2, 10).toUpperCase();
  return `TRX-${Date.now()}-${rand}`;
}

async function downloadQrisImage(url) {
  try {
    if (!url || !url.startsWith('http')) return null;
    const response = await axios({
      method: 'GET',
      url: url,
      responseType: 'arraybuffer',
      timeout: 10000, 
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Referer': 'https://atlantich2h.com/'
      }
    });
    return Buffer.from(response.data);
  } catch (error) {
    return null;
  }
}

async function jembud(id, config) {
  try {
    await axios.post(
      `${ATL_BASE}/deposit/instant`,
      qs.stringify({
        api_key: config.apiAtlantic,
        id: String(id),
        action: 'true'
      }),
      { headers: { "Content-Type": "application/x-www-form-urlencoded" }, timeout: 5000 }
    );
  } catch (e) {}
}

async function createdQris(harga, config) {
  const amount = Number(harga);
  const reffId = generateReffId();

  // ================= PAKASIR (NEW) =================
  if (config.method === "pakasir") {
    try {
        // Logika Create Transaction Pakasir
        const body = {
            project: config.project,
            order_id: reffId,
            amount: amount,
            customer_name: "Customer Bot",
            customer_email: "bot@telegram.com",
            customer_phone: "081234567890",
            api_key: config.apiKey
        };

        const res = await axios.post(`${PAKASIR_BASE}/transactioncreate/qris`, body, {
            headers: { "Content-Type": "application/json" }
        });

        const result = res.data;
        
        // Cek apakah payment number (QR String) ada
        if (!result?.payment?.payment_number) {
            console.error("[PAKASIR ERROR]", result);
            return null;
        }

        // Pakasir mungkin menambahkan fee, kita ambil total bayar dari respons mereka
        const totalBayar = result.payment.total_payment || amount;
        const qrString = result.payment.payment_number;

        return {
            idtransaksi: reffId, // Order ID kita sendiri
            jumlah: totalBayar,  // Jumlah yang harus dibayar user (setelah fee)
            imageqris: "",       // Pakasir return string, nanti digenerate bot jadi gambar
            qr_string: qrString, // String QRIS
            nominal: totalBayar
        };

    } catch (e) {
        console.error("[PAKASIR CREATE ERROR]", e.response?.data || e.message);
        return null;
    }
  }

  // ================= DUITKU =================
  if (config.method === "duitku") {
    try {
        const rawSignature = config.merchantCode + reffId + amount + config.apiKey;
        const signature = crypto.createHash("md5").update(rawSignature).digest("hex");

        const body = {
            merchantCode: config.merchantCode,
            paymentAmount: amount,
            paymentMethod: "SP",
            merchantOrderId: reffId,
            productDetails: "Pembayaran Bot",
            customerVaName: "Customer Bot",
            email: "customer@example.com",
            phoneNumber: "08123456789",
            itemDetails: [{ name: "Payment", price: amount, quantity: 1 }],
            callbackUrl: "https://example.com/callback",
            returnUrl: "https://example.com/return",
            signature: signature,
            expiryPeriod: 10
        };

        const res = await axios.post(`${DUITKU_BASE}/v2/inquiry`, body, {
            headers: { "Content-Type": "application/json" }
        });

        const result = res.data;
        if (result.statusCode !== "00") return null;

        return {
            idtransaksi: reffId,
            jumlah: amount,
            imageqris: "",
            qr_string: result.qrString,
            nominal: amount
        };

    } catch (e) { return null; }
  }

  // ================= ATLANTIC =================
  if (config.method === "atlantic") {
    try {
      const body = {
        api_key: config.apiAtlantic,
        reff_id: reffId,
        nominal: amount,
        type: "ewallet",
        metode: "QRIS",
      };

      const res = await axios.post(`${ATL_BASE}/deposit/create`, qs.stringify(body), {
          headers: { "Content-Type": "application/x-www-form-urlencoded" }, timeout: 15000
      });

      if (!res.data?.data) return null;
      const d = res.data.data;
      
      return {
        idtransaksi: d.id, 
        jumlah: amount,
        imageqris: d.qr_image || "",
        qr_string: d.qr_string || "",
        nominal: amount,
      };

    } catch (e) { return null; }
  }

  // ================= ORKUT =================
  try {
    const url = `${APIGATEWAY_ORKUT}/createpayment?apikey=${config.apikey}&amount=${amount}&username=${config.username}&token=${config.token}`;
    const { data } = await axios.get(url);
    if (!data?.result) return null;

    return {
      idtransaksi: data.result.idtransaksi,
      jumlah: data.result.jumlah,
      imageqris: data.result.imageqris?.url || "",
      qr_string: data.result.qr_string || "",
      nominal: amount,
    };
  } catch (e) { return null; }
}

async function cekStatus(id, amount, config) {

  // ================= PAKASIR (NEW) =================
  if (config.method === "pakasir") {
    try {
        // Cek Status menggunakan Order ID (reffId)
        // Perhatikan: Pakasir butuh param 'amount' di URL cek statusnya
        // amount di sini harus AMOUNT AWAL (sebelum fee) atau AMOUNT TOTAL tergantung logic Anda.
        // Biasanya Pakasir request amount yg diinput saat create.
        
        // Kita coba request detail transaksi
        const url = `${PAKASIR_BASE}/transactiondetail?project=${config.project}&amount=${amount}&order_id=${id}&api_key=${config.apiKey}`;
        
        const res = await axios.get(url);
        const status = res.data?.transaction?.status;

        if (status === "completed") {
            return true;
        }
        return false;

    } catch (e) {
        console.error("[PAKASIR CHECK ERROR]", e.message);
        return false;
    }
  }

  // ================= DUITKU =================
  if (config.method === "duitku") {
    try {
        const rawSignature = config.merchantCode + id + config.apiKey;
        const signature = crypto.createHash("md5").update(rawSignature).digest("hex");
        const body = { merchantCode: config.merchantCode, merchantOrderId: id, signature: signature };

        const res = await axios.post(`${DUITKU_BASE}/transactionStatus`, body, { headers: { "Content-Type": "application/json" } });
        return res.data?.statusCode === "00";
    } catch (e) { return false; }
  }

  // ================= ATLANTIC =================
  if (config.method === "atlantic") {
    try {
      const res = await axios.post(`${ATL_BASE}/deposit/status`, qs.stringify({ api_key: config.apiAtlantic, id: String(id) }), { headers: { "Content-Type": "application/x-www-form-urlencoded" }, timeout: 10000 });
      const status = res.data?.data?.status?.toLowerCase();
      if (status === "success") return true;
      if (status === "processing") { await jembud(id, config); return false; }
      return false;
    } catch (e) { return false; }
  }

  // ================= ORKUT =================
  try {
    const url = `${APIGATEWAY_ORKUT}/mutasiqr?apikey=${config.apikey}&username=${config.username}&token=${config.token}`;
    const { data } = await axios.get(url);
    const list = data?.result;
    if (!Array.isArray(list)) return false;
    return list.some(i => parseInt(i.kredit.toString().replace(/[^0-9]/g, "")) === parseInt(amount));
  } catch (e) { return false; }
}

module.exports = { createdQris, cekStatus, toRupiah, downloadQrisImage };