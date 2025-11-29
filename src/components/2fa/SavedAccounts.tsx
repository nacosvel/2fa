import { Database, Trash2, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import type { SavedAccount } from '@/types/2fa';
import { deleteAccount } from '@/services/storage';

interface SavedAccountsProps {
  accounts: SavedAccount[];
  onLoad: (account: SavedAccount) => void;
  onDelete: () => void;
  t: Record<string, string>;
}

export function SavedAccounts({ accounts, onLoad, onDelete, t }: SavedAccountsProps) {
  const handleDelete = (id: string) => {
    deleteAccount(id);
    onDelete();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Database className="w-5 h-5" />
          {t.savedAccounts}
        </CardTitle>
        <CardDescription>
          {accounts.length === 0 ? t.noSavedAccounts : `${accounts.length} 个已保存的账户`}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {accounts.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Database className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p className="text-sm">{t.noSavedAccounts}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {accounts.map((account) => (
              <div
                key={account.id}
                className="flex items-center justify-between p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{account.label}</p>
                  <p className="text-sm text-muted-foreground truncate">
                    {account.issuer}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {new Date(account.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center gap-2 ml-4">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onLoad(account)}
                  >
                    <Download className="w-4 h-4 mr-1" />
                    {t.load}
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button size="sm" variant="destructive">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>{t.deleteConfirm}</AlertDialogTitle>
                        <AlertDialogDescription>
                          {account.label} ({account.issuer})
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>{t.cancel}</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDelete(account.id)}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          {t.delete}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
