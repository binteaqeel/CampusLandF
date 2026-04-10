import React, { useEffect, useState } from 'react';
import { Loader2, PlusCircle, Trash2, Edit2, CheckCircle2 } from 'lucide-react';
import { itemService } from '../services/itemService';
import { Item } from '../types';
import { Link } from 'react-router-dom';
import { cn } from '../lib/utils';

export function Dashboard() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUserItems = async () => {
    try {
      const data = await itemService.getUserItems();
      setItems(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserItems();
  }, []);

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this item?")) return;
    try {
      await itemService.deleteItem(id);
      setItems(items.filter(i => i._id !== id));
    } catch (err: any) {
      alert("Failed to delete item");
    }
  };

  const handleToggleStatus = async (item: Item) => {
    try {
      const newStatus = item.status === 'claimed' ? 'unclaimed' : 'claimed';
      const updated = await itemService.updateItem(item._id, { status: newStatus });
      setItems(items.map(i => i._id === item._id ? updated : i));
    } catch (err: any) {
      alert("Failed to update status");
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-zinc-400" />
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-24">
      <header className="flex items-end justify-between">
        <div>
          <h1 className="text-4xl font-bold tracking-tight">My Dashboard</h1>
          <p className="text-zinc-500">Manage the items you've reported on campus.</p>
        </div>
        <div className="flex gap-4">
          <Link to="/post-lost" className="flex items-center gap-2 rounded-xl bg-black px-6 py-3 text-sm font-bold text-white transition-all hover:bg-zinc-800">
            <PlusCircle className="h-4 w-4" />
            Report Lost
          </Link>
          <Link to="/post-found" className="flex items-center gap-2 rounded-xl border border-black/10 bg-white px-6 py-3 text-sm font-bold text-black transition-all hover:bg-zinc-50">
            <PlusCircle className="h-4 w-4" />
            Report Found
          </Link>
        </div>
      </header>

      {items.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <div key={item._id} className="group relative flex flex-col overflow-hidden rounded-3xl border border-black/5 bg-white shadow-sm transition-all hover:shadow-md">
              <div className="aspect-video w-full overflow-hidden bg-zinc-100">
                {item.imageUrl ? (
                  <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-zinc-400">No Image</div>
                )}
              </div>
              <div className="flex flex-1 flex-col p-6">
                <div className="mb-2 flex items-center justify-between">
                  <span className={cn(
                    "rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider",
                    item.type === 'lost' ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-700"
                  )}>
                    {item.type}
                  </span>
                  <button 
                    onClick={() => handleToggleStatus(item)}
                    className={cn(
                      "flex items-center gap-1 text-[10px] font-bold uppercase transition-colors",
                      item.status === 'claimed' ? "text-emerald-600" : "text-zinc-400 hover:text-emerald-600"
                    )}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {item.status}
                  </button>
                </div>
                <h3 className="mb-1 text-lg font-bold line-clamp-1">{item.name}</h3>
                <p className="mb-4 text-sm text-zinc-500 line-clamp-2">{item.description}</p>
                
                <div className="mt-auto flex items-center justify-between border-t border-zinc-100 pt-4">
                  <div className="text-[10px] text-zinc-400">
                    Posted on {new Date(item.createdAt).toLocaleDateString()}
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleDelete(item._id)}
                      className="rounded-lg p-2 text-zinc-400 transition-colors hover:bg-red-50 hover:text-red-600"
                      title="Delete Item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex h-64 flex-col items-center justify-center rounded-[2rem] border border-dashed border-zinc-200 bg-zinc-50 text-center">
          <p className="mb-2 text-lg font-semibold text-zinc-900">You haven't posted any items yet</p>
          <p className="text-zinc-500">Items you report will appear here for you to manage.</p>
        </div>
      )}
    </div>
  );
}
