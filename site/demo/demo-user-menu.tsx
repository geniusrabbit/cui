import { DownloadIcon, SettingsIcon, UserMenu, useNotification } from "@geniusrabbit/cui";
import { useState } from "react";

const accounts = [
  { id: "1", name: "Traffic Desk" },
  { id: "2", name: "Northwind Media" },
  { id: "3", name: "Bluebird Apps" },
];

export function DemoUserMenu() {
  const { notify } = useNotification();
  const [accountId, setAccountId] = useState("1");

  return (
    <UserMenu
      name="alex@example.com"
      subtitle={accounts.find((account) => account.id === accountId)?.name}
      accounts={accounts.filter((account) => account.id !== accountId)}
      onAccountSelect={setAccountId}
      actions={[
        { id: "settings", label: "Settings", icon: <SettingsIcon />, href: "/demo/settings" },
        {
          id: "install",
          label: "Install",
          icon: <DownloadIcon />,
          onClick: () => notify({ title: "The app would be installed here" }),
        },
      ]}
      onSignOut={() => notify({ title: "The session would end here" })}
    />
  );
}
