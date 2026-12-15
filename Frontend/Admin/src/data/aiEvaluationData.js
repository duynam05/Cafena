import { catalog } from "./aiTestingData";

export const CURRENT_VERSION = "v2.1";
export const BASELINE_VERSION = "v2.0";

// Kịch bản: đầu vào và sản phẩm kỳ vọng xếp hạng 1
const bench = (id, name, type, roast, flavors, budget, code, fallbackName) => ({
  id,
  name,
  input: { type, roast, flavors, budget },
  expected: {
    code,
    name: catalog.find((p) => p.code === code)?.name ?? fallbackName,
  },
});

export const datasets = [
  {
    id: "q4",
    name: "Benchmark Q4/2026",
    baseline: { precision: 87.5, ndcg: 0.84 }, // số liệu của v2.0 trên bộ dữ liệu này
    cases: [
      bench(
        "KB-001",
        "Chua thanh, pha Pour Over, ngân sách 200k",
        "Arabica",
        "medium",
        "hoa nhài, cam chanh, hậu ngọt",
        200000,
        "SP-001",
      ),
      bench(
        "KB-014",
        "Đậm vị, ít chua, ngân sách 180k",
        "Robusta",
        "dark",
        "sô-cô-la, đậm",
        180000,
        "SP-002",
      ),
      bench(
        "KB-021",
        "Khách mới, ngân sách thấp",
        "Bất kỳ",
        "medium",
        "dễ uống, ngọt dịu",
        100000,
        "SP-011",
      ),
      bench(
        "KB-025",
        "Quà tặng cao cấp, vị hoa trái cây",
        "Arabica",
        "light",
        "hoa, trái cây",
        500000,
        "SP-012",
      ),
      bench(
        "KB-030",
        "Ngọt caramel, rang đậm",
        "Arabica",
        "dark",
        "caramel, ngọt dịu",
        150000,
        "SP-010",
      ),
      bench(
        "KB-033",
        "Trái cây, rang vừa",
        "Arabica",
        "medium",
        "trái cây, caramel",
        200000,
        "SP-013",
      ),
      bench(
        "KB-037",
        "Đắng nhẹ hậu ngọt, loại Culi",
        "Culi",
        "dark",
        "đắng nhẹ, hậu ngọt",
        200000,
        "SP-009",
      ),
      bench(
        "KB-042",
        "Không caffeine, vị thanh",
        "Arabica",
        "medium",
        "thanh, không caffeine",
        250000,
        "SP-099",
        "Arabica Decaf Colombia",
      ),
      bench(
        "KB-048",
        "Hương hoa nhài, vị trà",
        "Arabica",
        "light",
        "hoa nhài, trà",
        500000,
        "SP-012",
      ),
    ],
  },
  {
    id: "budget",
    name: "Kiểm tra ngân sách thấp",
    baseline: { precision: 100, ndcg: 0.88 },
    cases: [
      bench(
        "KB-101",
        "Dễ uống, dưới 100k",
        "Bất kỳ",
        "medium",
        "dễ uống",
        100000,
        "SP-011",
      ),
      bench(
        "KB-102",
        "Đậm, sô-cô-la, dưới 150k",
        "Bất kỳ",
        "dark",
        "đậm, sô-cô-la",
        150000,
        "SP-010",
      ),
      bench(
        "KB-103",
        "Arabica rang nhạt, dưới 200k",
        "Arabica",
        "light",
        "hoa",
        200000,
        "SP-008",
      ),
      bench(
        "KB-104",
        "Hạnh nhân, dưới 100k",
        "Bất kỳ",
        "any",
        "hạnh nhân",
        100000,
        "SP-011",
      ),
    ],
  },
];
