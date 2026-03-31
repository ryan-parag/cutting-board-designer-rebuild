import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getUserDesigns, deleteDesign, renameDesign } from '@/services/designService';
import type { SavedDesign } from '@/services/designService';
import { useBoardStore } from '@/store/useBoardStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Trash2, Edit2, Check, X, CookingPot } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function MyDesigns() {
  const navigate = useNavigate();
  const { user } = useBoardStore();
  const { toast } = useToast();

  const [designs, setDesigns] = useState<SavedDesign[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');

  useEffect(() => {
    // Redirect to home if not logged in
    if (!user) {
      navigate('/');
      return;
    }

    const fetchDesigns = async () => {
      try {
        const userDesigns = await getUserDesigns();
        setDesigns(userDesigns);
      } catch (error) {
        console.error('Failed to fetch designs:', error);
        toast({
          title: 'Error',
          description: 'Failed to load your designs',
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchDesigns();
  }, [user, navigate, toast]);

  const handleLoadDesign = (design: SavedDesign) => {
    const state = useBoardStore.getState();
    
    // Load the design using the proper store method
    state.loadConfig(design.config, design.unit_system);
    
    toast({
      title: 'Design loaded',
      description: `"${design.name}" has been loaded.`,
    });

    navigate('/');
  };

  const handleDelete = async (designId: string, designName: string) => {
    try {
      await deleteDesign(designId);
      setDesigns(designs.filter(d => d.id !== designId));
      toast({
        title: 'Design deleted',
        description: `"${designName}" has been removed.`,
      });
    } catch (error) {
      console.error('Failed to delete design:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete design',
        variant: 'destructive',
      });
    }
  };

  const handleStartRename = (design: SavedDesign) => {
    setEditingId(design.id);
    setEditName(design.name);
  };

  const handleSaveRename = async (designId: string) => {
    if (!editName.trim()) {
      toast({
        title: 'Error',
        description: 'Design name cannot be empty',
        variant: 'destructive',
      });
      return;
    }

    try {
      await renameDesign(designId, editName);
      setDesigns(designs.map(d =>
        d.id === designId ? { ...d, name: editName } : d
      ));
      setEditingId(null);
      toast({
        title: 'Design renamed',
        description: `Design has been renamed to "${editName}".`,
      });
    } catch (error) {
      console.error('Failed to rename design:', error);
      toast({
        title: 'Error',
        description: 'Failed to rename design',
        variant: 'destructive',
      });
    }
  };

  const handleCancelRename = () => {
    setEditingId(null);
    setEditName('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-white to-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="outline"
            size="icon"
            onClick={() => navigate('/')}
            className="rounded-full"
          >
            <ArrowLeft size={18} />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-zinc-950">My Designs</h1>
            <p className="text-sm text-muted-foreground mt-1">
              {designs.length} saved design{designs.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-zinc-950 mb-4" />
              <p className="text-muted-foreground">Loading your designs...</p>
            </div>
          </div>
        ) : designs.length === 0 ? (
          <div className="text-center flex flex-col items-center py-12 bg-white rounded-lg border border-border">
            <div className="p-2 rounded-lg bg-muted h-16 w-16 inline-flex items-center justify-center mb-4">
              <CookingPot size={32} className="text-muted-foreground" />
            </div>
            <p className="text-muted-foreground mb-4">No designs saved yet</p>
            <Button onClick={() => navigate('/')}>
              Create Your First Design
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {designs.map(design => (
              <div
                key={design.id}
                className="bg-white rounded-lg border border-border p-4 hover:shadow-sm transition-shadow relative"
              >
                <div className="flex flex-col gap-2 items-start ">
                  {/* Design Info */}
                  <div className="flex-1 w-full">
                    {editingId === design.id ? (
                      <div className="flex flex-col gap-1">
                        <label className="text-sm font-medium">Cutting Board Name</label>
                        <Input
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="flex-1 px-2 py-4"
                          placeholder="Design name"
                          autoFocus
                        />
                        <div className="grid grid-cols-1 gap-2 mt-2">
                          <Button
                            size="xs"
                            variant="outline"
                            onClick={handleCancelRename}
                            className="gap-2"
                          >
                            <X size={14} /> Cancel
                          </Button>
                          <Button
                            size="xs"
                            variant="default"
                            onClick={() => handleSaveRename(design.id)}
                            className="gap-2"
                          >
                            <Check size={14} />
                            Save
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="w-full">
                        <span className="inline-flex items-center text-xs font-medium text-muted-foreground">
                          {design.board_type === 'edge' ? 'Edge Grain' : 'End Grain'}
                        </span>
                        <h3 className="text-base font-semibold text-zinc-950 truncate mt-1">
                          {design.name}
                        </h3>
                        <div className="flex gap-3 mt-2 text-xs text-muted-foreground items-center">
                          <span>
                            {(design.metrics.boardWidth).toFixed(2)}" × {(design.metrics.edgeBoardLength).toFixed(2)}"
                          </span>
                          <span>
                            Last updated {new Date(design.updated_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  {editingId !== design.id && (
                    <div className="flex flex-col gap-2 w-full">
                      <div className="grid grid-cols-2 gap-2 items-center">
                        <Button
                          variant="outline"
                          size="xs"
                          onClick={() => handleStartRename(design)}
                        >
                          <Edit2 size={14} /> Edit Name
                        </Button>
                        <Button
                          variant="outline"
                          size="xs"
                          onClick={() => handleDelete(design.id, design.name)}
                          className="hover:bg-red-50 hover:text-red-600 hover:border-red-200"
                        >
                          <Trash2 size={14} /> Delete
                        </Button>
                      </div>
                      <Button
                        size="xs"
                        variant="default"
                        onClick={() => handleLoadDesign(design)}
                        className="w-full"
                      >
                        View
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
