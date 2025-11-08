import { useState, useEffect } from "react";
import { Edit2, Trash2, Plus, GripVertical } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { api } from "@/services/api";
import { toast } from "sonner";

interface GalleryItem {
  _id: string;
  src: string;
  title: string;
  category: string;
  order?: number;
  createdAt: string;
}

interface GalleryFormData {
  src: string;
  title: string;
  category: string;
}

const Gallery = () => {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [openForm, setOpenForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState<GalleryFormData>({
    src: "",
    title: "",
    category: "",
  });

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const response = await api.getAllGalleryItems();
      setItems(response.data || []);
    } catch (error: any) {
      toast.error(error.message || "Failed to fetch gallery items");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (!formData.src || !formData.title || !formData.category) {
        toast.error("Please fill in all required fields");
        return;
      }

      if (editingId) {
        await api.updateGalleryItem(editingId, formData);
        toast.success("Gallery item updated successfully");
      } else {
        await api.createGalleryItem(formData);
        toast.success("Gallery item created successfully");
      }

      setOpenForm(false);
      setEditingId(null);
      resetForm();
      fetchItems();
    } catch (error: any) {
      toast.error(error.message || "Failed to save gallery item");
    }
  };

  const handleEdit = (item: GalleryItem) => {
    setFormData({
      src: item.src,
      title: item.title,
      category: item.category,
    });
    setEditingId(item._id);
    setOpenForm(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this gallery item?")) {
      try {
        await api.deleteGalleryItem(id);
        toast.success("Gallery item deleted successfully");
        fetchItems();
      } catch (error: any) {
        toast.error(error.message || "Failed to delete gallery item");
      }
    }
  };

  const resetForm = () => {
    setFormData({
      src: "",
      title: "",
      category: "",
    });
    setEditingId(null);
  };

  const filteredItems = items.filter((item) =>
    item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const categories = Array.from(new Set(items.map(item => item.category)));

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Gallery</h1>
            <p className="text-muted-foreground">Manage gallery images and videos</p>
          </div>
          <Dialog open={openForm} onOpenChange={setOpenForm}>
            <DialogTrigger asChild>
              <Button onClick={() => resetForm()} className="gap-2">
                <Plus className="h-4 w-4" />
                Add Item
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>{editingId ? "Edit Gallery Item" : "Add Gallery Item"}</DialogTitle>
                <DialogDescription>
                  Add an image or video to your gallery
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label>Image/Video URL *</Label>
                  <Input
                    type="url"
                    value={formData.src}
                    onChange={(e) => setFormData({ ...formData, src: e.target.value })}
                    placeholder="https://example.com/image.jpg"
                    required
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Upload your image/video to a hosting service (e.g., Cloudinary, AWS S3) and paste the URL here
                  </p>
                </div>

                <div>
                  <Label>Title *</Label>
                  <Input
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g., Suncity Heights - Front View"
                    required
                  />
                </div>

                <div>
                  <Label>Category *</Label>
                  <div className="flex gap-2">
                    <Input
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      placeholder="e.g., exterior, interior, floorplan"
                      list="categoryList"
                      required
                    />
                    <datalist id="categoryList">
                      <option value="exterior" />
                      <option value="interior" />
                      <option value="floorplan" />
                      <option value="office" />
                      <option value="other" />
                      {categories.map(cat => (
                        <option key={cat} value={cat} />
                      ))}
                    </datalist>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Quick select: exterior, interior, floorplan, office, or other
                  </p>
                </div>

                {formData.src && (
                  <div className="mt-4">
                    <Label className="text-xs">Preview</Label>
                    <img
                      src={formData.src}
                      alt="Preview"
                      className="w-full h-40 object-cover rounded-lg mt-2"
                      onError={() => {
                        toast.error("Image URL failed to load");
                      }}
                    />
                  </div>
                )}

                <div className="flex gap-2 pt-4">
                  <Button type="submit" className="flex-1">
                    {editingId ? "Update Item" : "Add Item"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setOpenForm(false);
                      resetForm();
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Search */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Search Gallery</CardTitle>
          </CardHeader>
          <CardContent>
            <Input
              placeholder="Search by title or category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </CardContent>
        </Card>

        {/* Gallery Items Table */}
        {loading ? (
          <Card>
            <CardContent className="pt-6">
              <p className="text-center">Loading gallery items...</p>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Gallery Items</CardTitle>
              <CardDescription>
                Total: {filteredItems.length} items
              </CardDescription>
            </CardHeader>
            <CardContent>
              {filteredItems.length === 0 ? (
                <p className="text-center text-gray-500 py-8">No gallery items found. Add your first item!</p>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-12"></TableHead>
                        <TableHead>Title</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Preview</TableHead>
                        <TableHead>Order</TableHead>
                        <TableHead>Created</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredItems.map((item, idx) => (
                        <TableRow key={item._id}>
                          <TableCell>
                            <GripVertical className="h-4 w-4 text-muted-foreground" />
                          </TableCell>
                          <TableCell className="font-medium">{item.title}</TableCell>
                          <TableCell className="capitalize">{item.category}</TableCell>
                          <TableCell>
                            <img
                              src={item.src}
                              alt={item.title}
                              className="h-10 w-10 object-cover rounded"
                              onError={(e) => {
                                (e.target as HTMLImageElement).style.display = 'none';
                              }}
                            />
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {item.order || idx}
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {new Date(item.createdAt).toLocaleDateString()}
                          </TableCell>
                          <TableCell className="space-x-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleEdit(item)}
                            >
                              <Edit2 className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleDelete(item._id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </AdminLayout>
  );
};

export default Gallery;
