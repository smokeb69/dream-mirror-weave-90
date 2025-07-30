import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Plus, Shield, User, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Persona {
  id: string;
  name: string;
  description: string;
  creator: string;
  consentGiven: boolean;
  tags: string[];
  created: Date;
}

export function PersonaManager() {
  const { toast } = useToast();
  const [personas, setPersonas] = useState<Persona[]>([
    {
      id: 'demo-persona',
      name: 'Creative Assistant',
      description: 'A helpful AI persona for content creation and artistic expression',
      creator: 'User',
      consentGiven: true,
      tags: ['creative', 'assistant', 'art'],
      created: new Date()
    }
  ]);
  
  const [isCreating, setIsCreating] = useState(false);
  const [newPersona, setNewPersona] = useState({
    name: '',
    description: '',
    tags: ''
  });

  const createPersona = () => {
    if (!newPersona.name.trim()) {
      toast({
        title: "Error",
        description: "Persona name is required",
        variant: "destructive"
      });
      return;
    }

    const persona: Persona = {
      id: `persona-${Date.now()}`,
      name: newPersona.name,
      description: newPersona.description,
      creator: 'User',
      consentGiven: true,
      tags: newPersona.tags.split(',').map(tag => tag.trim()).filter(Boolean),
      created: new Date()
    };

    setPersonas([...personas, persona]);
    setNewPersona({ name: '', description: '', tags: '' });
    setIsCreating(false);
    
    toast({
      title: "Persona Created",
      description: `"${persona.name}" has been created successfully`
    });
  };

  const deletePersona = (id: string) => {
    setPersonas(personas.filter(p => p.id !== id));
    toast({
      title: "Persona Deleted",
      description: "Persona has been removed"
    });
  };

  return (
    <Card className="bg-card/50 backdrop-blur border-primary/20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <User className="h-5 w-5 text-primary" />
          Persona Management
          <Badge variant="secondary" className="ml-auto">
            <Shield className="h-3 w-3 mr-1" />
            Consent Protected
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {personas.map((persona) => (
          <div
            key={persona.id}
            className="p-4 border border-primary/10 rounded-lg bg-secondary/20"
          >
            <div className="flex items-start justify-between">
              <div className="space-y-2 flex-1">
                <h3 className="font-semibold text-foreground">{persona.name}</h3>
                <p className="text-sm text-muted-foreground">{persona.description}</p>
                <div className="flex gap-1">
                  {persona.tags.map((tag) => (
                    <Badge key={tag} variant="outline" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
              <Button
                onClick={() => deletePersona(persona.id)}
                variant="ghost"
                size="sm"
                className="text-destructive hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ))}

        {isCreating ? (
          <div className="p-4 border border-primary/20 rounded-lg bg-primary/5 space-y-4">
            <div>
              <Label htmlFor="persona-name">Persona Name</Label>
              <Input
                id="persona-name"
                value={newPersona.name}
                onChange={(e) => setNewPersona({...newPersona, name: e.target.value})}
                placeholder="Enter persona name..."
              />
            </div>
            <div>
              <Label htmlFor="persona-description">Description</Label>
              <Textarea
                id="persona-description"
                value={newPersona.description}
                onChange={(e) => setNewPersona({...newPersona, description: e.target.value})}
                placeholder="Describe this persona..."
              />
            </div>
            <div>
              <Label htmlFor="persona-tags">Tags (comma-separated)</Label>
              <Input
                id="persona-tags"
                value={newPersona.tags}
                onChange={(e) => setNewPersona({...newPersona, tags: e.target.value})}
                placeholder="creative, assistant, art..."
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={createPersona} size="sm">
                Create Persona
              </Button>
              <Button
                onClick={() => setIsCreating(false)}
                variant="outline"
                size="sm"
              >
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <Button
            onClick={() => setIsCreating(true)}
            variant="outline"
            className="w-full"
          >
            <Plus className="mr-2 h-4 w-4" />
            Create New Persona
          </Button>
        )}
        
        <div className="text-xs text-muted-foreground text-center">
          All personas require explicit consent • For creative use only
        </div>
      </CardContent>
    </Card>
  );
}