import { services } from "../data/services";
import ServiceCard from "./ServiceCard";
import ThermalCalculator from "./ThermalCalculator";

const Services = () => {
  return (
    <section id="servicios" className="scroll-mt-32 bg-slate-100 px-6 py-12">
      <div className="mx-auto max-w-6xl">
        <h2 className="text-center text-2xl font-bold text-slate-900 md:text-3xl mb-4">
          Servicios
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {services.map((service) => (
            <ServiceCard
              key={service.id}
              title={service.title}
              description={service.description}
            />
          ))}
        </div>
        <h3 className="mt-4 text-center text-lg text-blue-900 bg-blue-100">Todos los servicios tienen garantía</h3>
      </div>
      <div className="mt-8 rounded-xl bg-slate-800 p-5 text-slate-200">
          <h3 className="font-bold text-sky-400">Climatización</h3>

          <p className="mt-2 text-2xl leading-relaxed">
            <b className="text-2xl text-red-500 underline">CÁLCULO TÉRMICO</b><b className= "text-2xl text-red-500">:</b> Si aún no compraste tu equipo, puedo asesorarte de forma gratuita, para comprar con seguridad y garantizar una buena climatización todo el año.
          </p>
          <ThermalCalculator />
        </div>
    </section>
  );
};

export default Services;
