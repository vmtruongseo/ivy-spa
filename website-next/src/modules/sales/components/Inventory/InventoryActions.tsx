"use client"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Plus, ArrowRightLeft, Download, Upload } from "lucide-react"
import { createInventoryItem, createStockTransfer, importInventoryItems } from "@/actions/inventory"

interface InventoryActionsProps {
  locations: { id: string; name: string }[];
  items: { id: string; name: string }[];
  stockData?: any[];
}

export default function InventoryActions({ locations, items, stockData }: InventoryActionsProps) {
  const [addItemOpen, setAddItemOpen] = useState(false)
  const [transferOpen, setTransferOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleExport = () => {
    if (!stockData || stockData.length === 0) {
        alert("No data to export");
        return;
    }
    
    const headers = ["Item Name", "SKU", "Branch", "Quantity", "Unit", "Status"];
    const rows = stockData.map(stock => [
        stock.item?.name || "",
        stock.item?.sku || "",
        stock.branch?.name || "",
        stock.quantity || 0,
        stock.item?.unit || "",
        (stock.quantity || 0) < (stock.minThreshold || 0) ? "Low Stock" : "In Stock"
    ]);

    const csvContent = [
        "\uFEFF" + headers.join(","),
        ...rows.map(row => row.join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `inventory_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  const handleImportClick = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = async (event) => {
      const text = event.target?.result as string
      // Simple CSV parser
      const rows = text.split('\n').map(row => row.split(',').map(cell => cell.trim().replace(/^"|"$/g, '')))
      
      // Expected Header: Name, SKU, Type, Unit, Cost Price, Min Threshold
      const data = rows.slice(1).filter(row => row.length >= 2 && row[1]).map(row => ({
        name: row[0],
        sku: row[1],
        type: row[2]?.toLowerCase() || 'retail',
        unit: row[3]?.toLowerCase() || 'pcs',
        costPrice: row[4] || '0',
        minThreshold: row[5] || '10'
      }))

      if (data.length === 0) {
        alert("No valid data found in CSV")
        return
      }

      setLoading(true)
      const result = await importInventoryItems(data)
      if (result.success) {
        alert(`Imported ${result.count} items successfully. ${result.errors} errors.`)
      } else {
        alert("Import failed")
      }
      setLoading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
    reader.readAsText(file)
  }

  const handleAddItem = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    const formData = new FormData(e.currentTarget)
    const result = await createInventoryItem(formData)
    if (result.success) {
      setAddItemOpen(false)
      alert("Item created successfully")
    } else {
      alert(result.error)
    }
    setLoading(false)
  }

  const handleTransfer = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    const formData = new FormData(e.currentTarget)
    const result = await createStockTransfer(formData)
    if (result.success) {
      setTransferOpen(false)
      alert("Transfer request created successfully")
    } else {
      alert(result.error)
    }
    setLoading(false)
  }

  return (
    <div className="flex gap-2">
      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        accept=".csv" 
        onChange={handleFileChange} 
      />
      <Button variant="outline" className="gap-2" onClick={handleExport}>
        <Download size={16} />
        Export
      </Button>
      <Button variant="outline" className="gap-2" onClick={handleImportClick} disabled={loading}>
        <Upload size={16} />
        {loading ? "Importing..." : "Import"}
      </Button>
      <Dialog open={transferOpen} onOpenChange={setTransferOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" className="gap-2">
            <ArrowRightLeft size={18} />
            Transfer Stock
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Transfer Stock</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleTransfer} className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="fromLocation">From Location</Label>
              <Select name="fromLocation" required>
                <SelectTrigger>
                  <SelectValue placeholder="Select source" />
                </SelectTrigger>
                <SelectContent>
                  {locations.map(loc => (
                    <SelectItem key={loc.id} value={loc.id}>{loc.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="toLocation">To Location</Label>
              <Select name="toLocation" required>
                <SelectTrigger>
                  <SelectValue placeholder="Select destination" />
                </SelectTrigger>
                <SelectContent>
                  {locations.map(loc => (
                    <SelectItem key={loc.id} value={loc.id}>{loc.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="item">Item</Label>
              <Select name="item" required>
                <SelectTrigger>
                  <SelectValue placeholder="Select item" />
                </SelectTrigger>
                <SelectContent>
                  {items.map(item => (
                    <SelectItem key={item.id} value={item.id}>{item.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="quantity">Quantity</Label>
              <Input id="quantity" name="quantity" type="number" required min="1" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea id="notes" name="notes" placeholder="Reason for transfer..." />
            </div>
            <DialogFooter>
              <Button type="submit" disabled={loading}>
                {loading ? "Processing..." : "Create Transfer"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={addItemOpen} onOpenChange={setAddItemOpen}>
        <DialogTrigger asChild>
          <Button className="bg-ivy-primary hover:bg-ivy-primary/90 text-white gap-2">
            <Plus size={18} />
            Add Item
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Add New Inventory Item</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddItem} className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Item Name</Label>
              <Input id="name" name="name" required placeholder="e.g. Facial Cream" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="sku">SKU</Label>
              <Input id="sku" name="sku" required placeholder="e.g. ITEM-001" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="type">Type</Label>
              <Select name="type" required>
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="retail">Retail Product</SelectItem>
                  <SelectItem value="consumable">Consumable</SelectItem>
                  <SelectItem value="asset">Asset</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="unit">Unit</Label>
              <Select name="unit" required>
                <SelectTrigger>
                  <SelectValue placeholder="Select unit" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pcs">Piece (pcs)</SelectItem>
                  <SelectItem value="ml">Milliliter (ml)</SelectItem>
                  <SelectItem value="g">Gram (g)</SelectItem>
                  <SelectItem value="box">Box</SelectItem>
                  <SelectItem value="set">Set</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="costPrice">Cost Price</Label>
              <Input id="costPrice" name="costPrice" type="number" required min="0" />
            </div>
            <DialogFooter>
              <Button type="submit" disabled={loading}>
                {loading ? "Saving..." : "Save Item"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
