'use client';

import * as React from 'react';
import type { CartItem } from '@/lib/types';
import { Button } from './ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from './ui/card';
import { Separator } from './ui/separator';
import { Textarea } from './ui/textarea';
import { ScrollArea } from './ui/scroll-area';
import { MinusCircle, PlusCircle, Sparkles, Trash2, Loader2 } from 'lucide-react';

interface OrderSummaryProps {
  cart: CartItem[];
  setCart: React.Dispatch<React.SetStateAction<CartItem[]>>;
  isAiLoading: boolean;
  handleFetchUpsells: () => void;
}

const TAX_RATE = 0.07; // 7% tax

export function OrderSummary({ cart, setCart, isAiLoading, handleFetchUpsells }: OrderSummaryProps) {
  
  const updateQuantity = (itemId: string, delta: number) => {
    setCart(currentCart =>
      currentCart
        .map(item => {
          if (item.id === itemId) {
            return { ...item, quantity: item.quantity + delta };
          }
          return item;
        })
        .filter(item => item.quantity > 0)
    );
  };

  const updateSpecialRequests = (itemId: string, text: string) => {
    setCart(currentCart =>
      currentCart.map(item =>
        item.id === itemId ? { ...item, specialRequests: text } : item
      )
    );
  };
  
  const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const taxes = subtotal * TAX_RATE;
  const total = subtotal + taxes;

  if (cart.length === 0) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="font-headline text-3xl">Your Order</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-12">Your cart is empty. Add some items to get started!</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full flex flex-col h-full">
      <CardHeader>
        <CardTitle className="font-headline text-3xl">Your Order</CardTitle>
      </CardHeader>
      <ScrollArea className="flex-grow">
        <CardContent className="space-y-4">
          {cart.map(item => (
            <div key={item.id} className="space-y-3">
              <div className="flex justify-between items-start">
                <div className="flex-grow">
                  <p className="font-bold">{item.name}</p>
                  <p className="text-sm text-muted-foreground">${item.price.toFixed(2)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => updateQuantity(item.id, -1)}>
                    {item.quantity === 1 ? <Trash2 className="h-4 w-4 text-destructive" /> : <MinusCircle className="h-4 w-4" />}
                  </Button>
                  <span className="w-6 text-center font-bold">{item.quantity}</span>
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => updateQuantity(item.id, 1)}>
                    <PlusCircle className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <Textarea
                placeholder="Add special requests..."
                className="text-sm"
                value={item.specialRequests}
                onChange={(e) => updateSpecialRequests(item.id, e.target.value)}
              />
            </div>
          ))}
          <Separator />
           <div>
            <h3 className="font-semibold mb-2">Contactless Delivery</h3>
             <Textarea placeholder="e.g., Leave at the front door, don't ring the bell." />
           </div>
        </CardContent>
      </ScrollArea>
      <CardFooter className="flex-col !p-6 space-y-4 mt-auto">
        <div className="w-full space-y-2">
          <div className="flex justify-between">
            <p>Subtotal</p>
            <p>${subtotal.toFixed(2)}</p>
          </div>
          <div className="flex justify-between">
            <p>Taxes</p>
            <p>${taxes.toFixed(2)}</p>
          </div>
          <Separator />
          <div className="flex justify-between font-bold text-lg">
            <p>Total</p>
            <p>${total.toFixed(2)}</p>
          </div>
        </div>
        <Button
          variant="outline"
          className="w-full bg-accent/20 border-accent text-accent-foreground hover:bg-accent/40 hover:text-accent-foreground"
          onClick={handleFetchUpsells}
          disabled={isAiLoading}
        >
          {isAiLoading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="mr-2 h-4 w-4" />
          )}
          Get AI Suggestions
        </Button>
        <Button size="lg" className="w-full h-12 text-lg">Place Order</Button>
      </CardFooter>
    </Card>
  );
}
