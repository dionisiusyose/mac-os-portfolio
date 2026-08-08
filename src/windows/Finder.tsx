import WindowControls from "#components/WindowControls";
import { locations } from "#constants/index";
import WindowWrapper from "#hoc/WindowWrapper";
import useLocationStore, { type ActiveLocationValue } from "#store/location";
import useWindowStore, { type WindowKey } from "#store/window";
import clsx from "clsx";
import { Search } from "lucide-react";

const Finder = () => {
  const { openWindow } = useWindowStore();

  const { activeLocation, setActiveLocation } = useLocationStore();

  type ChildItem = NonNullable<ActiveLocationValue["children"]>[number];

  const openItem = (item: ChildItem) => {
    if ("children" in item) return setActiveLocation(item);
    if (item.fileType === "pdf") return openWindow("resume");
    if (["fig", "url"].includes(item.fileType) && "href" in item && item.href)
      return window.open(item.href, "_blank");

    openWindow(`${item.fileType}${item.kind}` as WindowKey, item);
  };

  const renderList = (name: string, items: ActiveLocationValue[]) => (
    <div>
      <h3>{name}</h3>

      <ul>
        {items.map((item) => (
          <li
            key={item.id}
            onClick={() => setActiveLocation(item)}
            className={clsx(
              item.id === activeLocation.id ? "active" : "not-active",
            )}
          >
            <img src={item.icon} className="w-4" alt={item.name} />
            <p className="text-sm font-medium truncate">{item.name}</p>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <>
      <div id="window-header">
        <WindowControls target="finder" />
        <Search className="icon" />
      </div>

      <div className="bg-white flex h-full">
        <div className="sidebar">
          {renderList("Favorites", Object.values(locations))}
          {renderList("My Projects", locations.work.children)}
        </div>

        <ul className="content">
          {activeLocation?.children.map((item) => (
            <li
              key={item.id}
              className={"position" in item ? item.position : undefined}
              onClick={() => {
                openItem(item);
              }}
            >
              <img src={item.icon} alt={item.name} />
              <p>{item.name}</p>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
};

const FinderWindow = WindowWrapper(Finder, "finder");
export default FinderWindow;
