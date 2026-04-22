import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Plus, BookOpen } from 'lucide-react';
import BookCard from '../components/books/BookCard';
import CreateBookDialog from '../components/books/CreateBookDialog';
import { toast } from 'sonner';

export default function Books() {
  const [showCreate, setShowCreate] = useState(false);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { data: books = [], isLoading } = useQuery({
    queryKey: ['books'],
    queryFn: () => base44.entities.Book.list('-updated_date'),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Book.create(data),
    onSuccess: (book) => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
      setShowCreate(false);
      toast.success('Livro criado com sucesso!');
      navigate(`/editor/${book.id}`);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Book.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['books'] });
      toast.success('Livro excluído');
    },
  });

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Meus Livros</h1>
          <p className="text-muted-foreground text-sm mt-1">{books.length} projeto{books.length !== 1 ? 's' : ''}</p>
        </div>
        <Button onClick={() => setShowCreate(true)} className="gap-2 bg-primary hover:bg-primary/90">
          <Plus className="w-4 h-4" /> Novo livro
        </Button>
      </div>

      {books.length === 0 && !isLoading ? (
        <div className="text-center py-20">
          <BookOpen className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
          <h3 className="text-lg font-semibold mb-2">Nenhum livro ainda</h3>
          <p className="text-muted-foreground mb-6">Toda grande história começa com a primeira palavra.</p>
          <Button onClick={() => setShowCreate(true)} className="gap-2 bg-primary hover:bg-primary/90">
            <Plus className="w-4 h-4" /> Criar meu primeiro livro
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {books.map(book => (
            <BookCard key={book.id} book={book} onDelete={(id) => deleteMutation.mutate(id)} />
          ))}
        </div>
      )}

      <CreateBookDialog 
        open={showCreate} 
        onOpenChange={setShowCreate} 
        onSubmit={(data) => createMutation.mutate(data)}
        isLoading={createMutation.isPending}
      />
    </div>
  );
}