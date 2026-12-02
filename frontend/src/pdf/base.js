import logoUrl from "../assets/logo-jaya.png";

const AZUL = [30, 58, 95]; // color del sistema (#1e3a5f)
const ROJO_FONDO = [248, 216, 204]; // --alerta-fondo
const ROJO_TEXTO = [166, 61, 34]; // --peligro
const MARGEN = 40;

export const dinero = (n) => `$ ${Number(n).toFixed(2)}`;

// "2026-01-31" -> "31/01/2026"
export const fechaCorta = (iso) => {
  if (!iso) return "-";
  const [a, m, d] = iso.split("-");
  return `${d}/${m}/${a}`;
};

// "2026-01-31 10:15" -> "31/01/2026 10:15"
export const fechaHoraCorta = (texto) => {
  if (!texto || texto === "—") return "-";
  const [fecha, hora = ""] = texto.split(" ");
  return `${fechaCorta(fecha)} ${hora}`.trim();
};

// Carga el logo a 400 px de ancho para que el PDF no pese de más
async function cargarLogo() {
  try {
    const img = new Image();
    img.src = logoUrl;
    await img.decode();
    const ancho = 400;
    const alto = Math.round((ancho * img.naturalHeight) / img.naturalWidth);
    const lienzo = document.createElement("canvas");
    lienzo.width = ancho;
    lienzo.height = alto;
    lienzo.getContext("2d").drawImage(img, 0, 0, ancho, alto);
    return { datos: lienzo.toDataURL("image/png"), proporcion: alto / ancho };
  } catch {
    return null; // si no carga el logo, el PDF se genera sin él
  }
}

// Se carga la librería solo al descargar, para no hacer pesada la aplicación
export async function crearPdf({ titulo, subtitulo = [], horizontal = false }) {
  const [{ jsPDF }, { default: autoTable }, logo] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
    cargarLogo(),
  ]);

  const doc = new jsPDF({
    orientation: horizontal ? "landscape" : "portrait",
    unit: "pt",
    format: "a4",
  });
  const ancho = doc.internal.pageSize.getWidth();

  const anchoLogo = 90;
  let xTexto = MARGEN;
  if (logo) {
    doc.addImage(logo.datos, "PNG", MARGEN, 24, anchoLogo, anchoLogo * logo.proporcion);
    xTexto = MARGEN + anchoLogo + 15;
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(...AZUL);
  doc.text("PAPELERÍA JAYA", xTexto, 44);

  doc.setFontSize(13);
  doc.text(titulo, xTexto, 64);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(80);
  doc.text(`Generado: ${new Date().toLocaleString("es-MX")}`, ancho - MARGEN, 44, {
    align: "right",
  });

  let y = 100;
  subtitulo.forEach((linea) => {
    doc.text(linea, MARGEN, y);
    y += 13;
  });

  return { doc, autoTable, y: y + 10 };
}

// Dibuja un título y su tabla. Si no hay filas, escribe un aviso en lugar de la tabla.
export function agregarTabla(
  ctx,
  {
    titulo,
    columnas,
    filas,
    anchos = [],
    vacio = "Sin registros.",
    negritaUltima = false,
    alerta = false,
  }
) {
  const { doc, autoTable } = ctx;
  const alto = doc.internal.pageSize.getHeight();
  let y = ctx.y;

  if (y > alto - 110) {
    doc.addPage();
    y = MARGEN;
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(...AZUL);
  doc.text(titulo, MARGEN, y);
  y += 10;

  if (filas.length === 0) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(vacio, MARGEN, y + 14);
    ctx.y = y + 42;
    return;
  }

  let finalY = y;
  autoTable(doc, {
    startY: y,
    head: [columnas],
    body: filas,
    theme: "grid",
    margin: { left: MARGEN, right: MARGEN, bottom: 40 },
    styles: { font: "helvetica", fontSize: 8, cellPadding: 4, overflow: "linebreak", valign: "middle" },
    headStyles: { fillColor: AZUL, textColor: 255, halign: "center" },
    alternateRowStyles: { fillColor: [246, 244, 239] },
    columnStyles: Object.fromEntries(
      anchos.map((w, i) => (w ? [i, { cellWidth: w }] : null)).filter(Boolean)
    ),
    didParseCell: (datos) => {
      if (datos.section !== "body") return;
      if (negritaUltima && datos.row.index === filas.length - 1) {
        datos.cell.styles.fontStyle = "bold";
      }
      if (alerta) {
        datos.cell.styles.fillColor = ROJO_FONDO;
        // la última columna ("Situación") va en rojo oscuro y negrita
        if (datos.column.index === columnas.length - 1) {
          datos.cell.styles.textColor = ROJO_TEXTO;
          datos.cell.styles.fontStyle = "bold";
        }
      }
    },
    didDrawPage: (datos) => {
      finalY = datos.cursor.y;
    },
  });
  ctx.y = finalY + 28;
}

// Numera las páginas y descarga el archivo
export function guardarPdf(ctx, nombre) {
  const { doc } = ctx;
  const paginas = doc.getNumberOfPages();
  const ancho = doc.internal.pageSize.getWidth();
  const alto = doc.internal.pageSize.getHeight();

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(120);
  for (let i = 1; i <= paginas; i++) {
    doc.setPage(i);
    doc.text(`Página ${i} de ${paginas}`, ancho / 2, alto - 20, { align: "center" });
  }
  doc.save(nombre);
}