import { Wallet, Sparkles, LogOut, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useWeb3 } from "@/hooks/useWeb3";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";

export const Header = () => {
  const { account, balance, connectWallet, disconnectWallet, switchAccount, debugContractInfo } = useWeb3();
  const shorten = (addr: string) => addr.slice(0, 6) + "..." + addr.slice(-4);
  const [debug, setDebug] = useState<{ chainId: string; address: string; hasCode: boolean } | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const info = await debugContractInfo?.();
        if (mounted && info) setDebug(info as any);
      } catch {}
    })();
    return () => { mounted = false; };
  }, [account, debugContractInfo]);
  return (
    <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-primary rounded-lg flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-secondary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
                BlockLucky
              </h1>
              <p className="text-xs text-muted-foreground">EtherBay Lottery</p>
              {debug && (
                <div className="text-[10px] mt-1 text-muted-foreground">
                  <span className="mr-1">Contract:</span>
                  <span className="font-mono">
                    {debug.address ? debug.address.slice(0, 10) + "…" + debug.address.slice(-6) : "(non défini)"}
                  </span>
                  <span className={`ml-2 ${debug.hasCode ? "text-green-500" : "text-red-500"}`}>
                    {debug.hasCode ? "code: OK" : "code: NONE"}
                  </span>
                </div>
              )}
            </div>
          </Link>
          
          <div className="flex items-center gap-3">
            {account && (
              <div className="text-right hidden sm:block">
                <div className="text-xs text-muted-foreground">Balance</div>
                <div className="text-sm font-semibold">{parseFloat(balance).toFixed(4)} ETH</div>
              </div>
            )}
            {account ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="hero" size="lg" className="gap-2">
                    <Wallet className="w-4 h-4" />
                    {shorten(account)}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={switchAccount}>
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Changer de compte
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={disconnectWallet}>
                    <LogOut className="w-4 h-4 mr-2" />
                    Déconnexion
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button variant="hero" size="lg" className="gap-2" onClick={connectWallet}>
                <Wallet className="w-4 h-4" />
                Connect Wallet
              </Button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
