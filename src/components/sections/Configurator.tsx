import { SystemConfigurator } from "@/components/interactive/SystemConfigurator";

/** Lead estimator (hours saved). Lives on /services/whatsapp-crm-lead-systems; anchor #build-your-system. */
export function Configurator() {
  return (
    <section id="build-your-system" data-scene="configurator" aria-label="Build your system" className="relative py-24 sm:py-32">
      <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
        <SystemConfigurator />
      </div>
    </section>
  );
}
