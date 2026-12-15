export const initialInvoices = [
  {
    id: "HD-2026-0421",
    orderId: "#DH-2026-081",
    customer: "Võ Tấn Phát",
    taxCode: "0314829102",
    date: "11/12/2026",
    status: "Đã thanh toán",
    items: [
      {
        name: "Fine Robusta 500g",
        quantity: 2,
        total: 640000,
      },
    ],
    shippingFee: 50000,
    total: 690000,
  },
  {
    id: "HD-2026-0420",
    orderId: "#DH-2026-083",
    customer: "Lê Quốc Bảo",
    taxCode: "0314829102",
    date: "12/12/2026",
    status: "Chờ thanh toán",
    items: [
      {
        name: "Sản phẩm cà phê",
        quantity: 1,
        total: 520000,
      },
    ],
    shippingFee: 0,
    total: 520000,
  },
];
