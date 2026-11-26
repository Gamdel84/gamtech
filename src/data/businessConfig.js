export const business = {
  name: "GAM Soluciones Técnicas",
  phone: "+54 9 11 6262-3005",
  whatsappNumber: "5491162623005",
  instagram: "gamtechserv",
  logo: "/GAM_soluciones_tecnicas_logo.png",
};
export const defaultContactMessage = "Hola Gustavo, quiero consultar por un presupuesto.";
export const buildWhatsAppUrl = (message = defaultContactMessage) =>
  `https://wa.me/${business.whatsappNumber}?text=${encodeURIComponent(message)}`;
