"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useJuejinStore } from "@/stores/juejin-store";

export function CookieRenewalDialog() {
  const renewalUserId = useJuejinStore((s) => s.renewalUserId);
  const accounts = useJuejinStore((s) => s.accounts);
  const updateCookie = useJuejinStore((s) => s.updateCookie);
  const clearRenewal = useJuejinStore((s) => s.clearRenewal);

  const [cookieInput, setCookieInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const account = renewalUserId ? accounts[renewalUserId] : null;
  const open = !!renewalUserId;

  const handleRenew = async () => {
    if (!renewalUserId || !cookieInput.trim()) return;
    setLoading(true);
    setError("");
    try {
      await updateCookie(renewalUserId, cookieInput.trim());
      setCookieInput("");
      clearRenewal();
    } catch (e) {
      setError(e instanceof Error ? e.message : "续期失败");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setCookieInput("");
    setError("");
    clearRenewal();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && handleClose()}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Cookie 已过期</DialogTitle>
          <DialogDescription>
            请为以下账号重新粘贴 Cookie 以续期
          </DialogDescription>
        </DialogHeader>

        {account && (
          <div className="flex items-center gap-3 rounded-lg border p-3">
            <img
              src={account.avatar}
              alt={account.userName}
              className="size-9 shrink-0 rounded-full"
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{account.userName}</p>
              <p className="truncate text-xs text-muted-foreground">
                Cookie 已过期
              </p>
            </div>
          </div>
        )}

        <div className="space-y-3">
          <Input
            placeholder="粘贴新的掘金 Cookie..."
            value={cookieInput}
            onChange={(e) => setCookieInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleRenew()}
          />
          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={handleClose}>
            取消
          </Button>
          <Button
            onClick={handleRenew}
            disabled={loading || !cookieInput.trim()}
          >
            {loading ? "验证中..." : "验证并更新"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
