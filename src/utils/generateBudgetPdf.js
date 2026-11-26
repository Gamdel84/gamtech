import { business } from "../data/businessConfig";
import { jsPDF } from 'jspdf';
import { money, taskLabel, materialLabel, budgetNote } from './budgetMath';

const getImageBase64 = async (path) => {
  const response = await fetch(path);
  if (!response.ok) throw new Error('No se pudo cargar el logo');
  const blob = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

export const generateBudgetPdf = async ({ clientName, taskDescription, tasks, materials, labor, total }) => {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const w = doc.internal.pageSize.getWidth();
  const h = doc.internal.pageSize.getHeight();
  const margin = 15;
  const left = 22;
  const right = w - 22;
  const width = right - left;
  const bottom = h - 31;
  const today = new Date().toLocaleDateString('es-AR');
  let logo = null;
  let logoSize = null;
  try {
    logo = await getImageBase64(business.logo);
    const properties = doc.getImageProperties(logo);
    const scale = Math.min((w - 42) / properties.width, 35 / properties.height);
    logoSize = { width: properties.width * scale, height: properties.height * scale };
  } catch (error) {
    console.error('No se pudo cargar el logo:', error);
    logo = null;
  }
  let y = 0;
  const font = (size = 10, bold = false, color = [51, 65, 85]) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(size);
    doc.setTextColor(...color);
  };
  const frame = () => {
    doc.setDrawColor(30, 41, 59);
    doc.setLineWidth(0.5);
    doc.rect(margin, margin, w - 2 * margin, h - 2 * margin);
    doc.setFillColor(15, 23, 42);
    doc.rect(margin, margin, w - 2 * margin, 48, 'F');
    if (logo && logoSize) {
      doc.addImage(logo, 'PNG', (w-logoSize.width)/2, margin+4+(35-logoSize.height)/2, logoSize.width, logoSize.height);
    } else {
      font(20, true, [255,255,255]);
      doc.text(business.name, w/2, margin+17, { align: 'center' });
      font(10, false, [125,211,252]);
      doc.text('Electricidad · Seguridad · Climatización', w/2, margin+25, { align: 'center' });
    }
    font(9, false, [186,230,253]);
    doc.text(`WhatsApp: ${business.phone}`, w/2, margin+44, { align: 'center' });
    doc.setDrawColor(14, 165, 233);
    doc.setLineWidth(1.2);
    doc.line(margin, margin+48, w-margin, margin+48);
    y = margin+57;
  };
  const footer = () => {
    font(8, false, [100,116,139]);
    doc.text(doc.splitTextToSize(budgetNote, width), w/2, h-25, { align: 'center' });
  };
  const ensure = (space) => {
    if (y+space > bottom) { footer(); doc.addPage(); frame(); }
  };
  const paragraph = (text, indent = 0) => {
    font();
    const lines = doc.splitTextToSize(text, width-indent);
    lines.forEach((line) => { ensure(6); font(); doc.text(line,left+indent,y); y+=5; });
  };
  const heading = (text) => {
    ensure(15);
    font(12,true,[15,23,42]);
    doc.text(text,left,y);
    y+=8;
  };
  frame();
  heading('Presupuesto');
  paragraph(`Cliente: ${clientName.trim() || 'Sin especificar'}`);
  paragraph(`Fecha: ${today}`);
  y+=5;
  heading('Descripción de los trabajos');
  paragraph(taskDescription.trim() || 'Sin descripción detallada.');
  y+=5;
  heading('Detalle de mano de obra');
  if (tasks.length) tasks.forEach((task) => paragraph(`- ${taskLabel(task)}`, 3));
  if (labor > 0) paragraph('- Mano de obra adicional según descripción.', 3);
  if (!tasks.length && !(labor > 0)) paragraph('Según descripción de los trabajos.', 3);
  y+=5;
  heading('Detalle de materiales necesarios');
  if (materials.length) materials.forEach((material) => paragraph(`- ${materialLabel(material)}`, 3));
  else paragraph('No incluye materiales o corren por cuenta del cliente.', 3);
  y+=7;
  ensure(30);
  doc.setFillColor(15,23,42);
  doc.roundedRect(left,y-4,width,25,3,3,'F');
  font(12,true,[255,255,255]);
  doc.text(materials.length ? 'Materiales + mano de obra' : 'Mano de obra',left+5,y+4);
  font(18,true,[255,255,255]);
  doc.text(money(total).replace(/\u00a0/g,' '),right-5,y+15,{align:'right'});
  y+=30;
  footer();
  const count = doc.getNumberOfPages();
  for (let i=1;i<=count;i++) {
    doc.setPage(i);
    font(8,false,[100,116,139]);
    doc.text(`${i} / ${count}`,right,h-18,{align:'right'});
  }
  const safeName = clientName.trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60);
  doc.save(`presupuesto-gam${safeName ? '-'+safeName : ''}-${today.replace(/\//g,'-')}.pdf`);
};
