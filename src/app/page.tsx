'use client';

import * as React from 'react';
import { useState } from 'react';
import { ShoppingCart, Sparkles, Loader2 } from 'lucide-react';
import type { CartItem, MenuItem } from '@/lib/types';
import { MENU_DATA } from '@/lib/menu-data';
import { useIsMobile } from '@/hooks/use-mobile';
import { AppHeader } from '@/components/AppHeader';
import { MenuComponent } from '@/components/MenuComponent';
import { OrderSummary } from '@/components/OrderSummary';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { getUpsellSuggestions } from './actions';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

export default function OrderPage() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<{suggestions: string[], summary: string} | null>(null);
  const { toast } = useToast();

  const isMobile = useIsMobile();

  const handleAddToCart = (item: MenuItem) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(cartItem => cartItem.id === item.id);
      if (existingItem) {
        return prevCart.map(cartItem =>
          cartItem.id === item.id
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem
        );
      }
      return [...prevCart, { ...item, quantity: 1, specialRequests: '' }];
    });
    toast({
      title: "Added to cart",
      description: `${item.name} is now in your order.`,
    })
  };

  const handleFetchUpsells = async () => {
    if (cart.length === 0) {
      toast({
        variant: "destructive",
        title: "Your cart is empty",
        description: "Add items to your cart to get AI suggestions.",
      });
      return;
    }
    
    setIsAiLoading(true);
    try {
      const order = {
        items: cart.map(item => ({
          name: item.name,
          quantity: item.quantity,
          price: item.price,
          specialRequests: item.specialRequests || '',
        })),
      };
      const suggestions = await getUpsellSuggestions(order);
      setAiSuggestions(suggestions);
    } catch (error) {
      console.error("Failed to get AI suggestions:", error);
      toast({
        variant: "destructive",
        title: "An error occurred",
        description: "Could not fetch AI-powered suggestions at this time.",
      });
    } finally {
      setIsAiLoading(false);
    }
  };

  const addSuggestionToCart = (suggestionName: string) => {
    const itemToAdd = MENU_DATA.find(item => item.name.toLowerCase() === suggestionName.toLowerCase());
    if (itemToAdd) {
      handleAddToCart(itemToAdd);
    } else {
       toast({
        variant: "destructive",
        title: "Item not found",
        description: `Could not find "${suggestionName}" in the menu.`,
      });
    }
  }

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const orderSummaryProps = {
    cart,
    setCart,
    isAiLoading,
    handleFetchUpsells,
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <AppHeader />
      <main className="flex-1 container mx-auto p-4 md:px-8 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 lg:gap-12">
          <div className="lg:col-span-2">
            <MenuComponent menuItems={MENU_DATA} onAddToCart={handleAddToCart} />
          </div>
          <aside className="hidden lg:block lg:col-span-1">
            <div className="sticky top-24">
              <OrderSummary {...orderSummaryProps} />
            </div>
          </aside>
        </div>
      </main>
      {isMobile && totalItems > 0 && (
        <Sheet>
          <SheetTrigger asChild>
            <Button size="lg" className="fixed bottom-4 inset-x-4 w-auto mx-auto h-16 rounded-full shadow-2xl animate-in fade-in slide-in-from-bottom-10 duration-500">
              <ShoppingCart className="mr-3" />
              View Order ({totalItems} items) - ${subtotal.toFixed(2)}
            </Button>
          </SheetTrigger>
          <SheetContent side="bottom" className="h-[90vh] flex flex-col">
            <SheetHeader>
              <SheetTitle className="font-headline text-3xl">Your Order</SheetTitle>
            </SheetHeader>
            <OrderSummary {...orderSummaryProps} />
          </SheetContent>
        </Sheet>
      )}

      {aiSuggestions && (
         <AlertDialog open={!!aiSuggestions} onOpenChange={() => setAiSuggestions(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle className="flex items-center gap-2 font-headline text-2xl">
                <Sparkles className="text-accent" />
                We think you'll love these!
              </AlertDialogTitle>
              <AlertDialogDescription className="pt-2">
                {aiSuggestions.summary}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <div className="space-y-3 py-4">
              {aiSuggestions.suggestions.map((suggestion, index) => (
                <div key={index} className="flex justify-between items-center bg-secondary/50 p-3 rounded-lg">
                  <p className="font-semibold">{suggestion}</p>
                  <Button size="sm" onClick={() => addSuggestionToCart(suggestion)}>Add</Button>
                </div>
              ))}
            </div>
            <AlertDialogFooter>
              <AlertDialogCancel>Close</AlertDialogCancel>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </div>
  );
}
