import { ConsentDialog } from "./components/ConsentDialog";
import { MapView } from "./components/MapView";
import { PlacePicker } from "./components/PlacePicker";
import { Sidebar } from "./components/Sidebar";
import { SosButton } from "./components/SosButton";
import { SosOverlay } from "./components/SosOverlay";
import { Toast } from "./components/Toast";
import { TopBar } from "./components/TopBar";
import { usePlanner } from "./state/PlannerContext";

export default function App() {
  const { mapWide } = usePlanner();

  return (
    <div className={`app ${mapWide ? "is-map-wide" : ""}`}>
      <Sidebar />
      <main className="map-stage">
        <MapView />
        <TopBar />
        <SosButton />
      </main>
      <PlacePicker />
      <ConsentDialog />
      <SosOverlay />
      <Toast />
    </div>
  );
}
