// src/app/ai-chart/page.tsx
'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { HAIER_CATALOG, CATEGORIES, HaierProduct } from '../data/haier-catalog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Send, ShoppingBag, Trash2 } from 'lucide-react';

interface InteractiveOption {
  id: string;
  label: string;
  sublabel?: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  stepTitle?: string;
  uiType?: 'radio' | 'checklist' | 'none';
  options?: InteractiveOption[];
  recommendedProducts?: HaierProduct[];
}

interface QuoteItem {
  product: HaierProduct;
  selectedColor: string;
  quantity: number;
}

const CATEGORY_OPTIONS: InteractiveOption[] = CATEGORIES.map((cat) => ({
  id: cat,
  label: cat,
}));

const createWelcomeMessage = (id: string): ChatMessage => ({
  id,
  role: 'assistant',
  content: 'Assalam-o-Alaikum! search and buy product here you can talk with AI in every language  .......',
  uiType: 'radio',
  options: CATEGORY_OPTIONS,

});

const QUICK_PROMPTS = ['1.5 Ton Solar AC', 'Best Selling Fridge', '55 Inch 4K TV'];

const formatPKR = (amount: number) => `PKR ${amount.toLocaleString()}`;

const pillClass = (active: boolean) =>
  `rounded-full border px-3.5 py-1.5 text-sm transition ${
    active
      ? 'border-blue-700 bg-blue-700 text-white'
      : 'border-slate-200 bg-white text-slate-700 hover:border-blue-700 hover:text-blue-700'
  }`;

export default function HaierAssistantPage() {
  const router = useRouter();
  const [messages, setMessages] = useState<ChatMessage[]>([createWelcomeMessage('welcome-1')]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedChecklist, setSelectedChecklist] = useState<string[]>([]);
  const [quoteItems, setQuoteItems] = useState<QuoteItem[]>([]);
  const [selectedColorsMap, setSelectedColorsMap] = useState<Record<string, string>>({});
  const [isQuoteOpen, setIsQuoteOpen] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messageCounterRef = useRef(1);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const getNextId = (prefix: string) => {
    messageCounterRef.current += 1;
    return `${prefix}-${messageCounterRef.current}`;
  };

  const goToOrder = (product: HaierProduct, preferredColor?: string) => {
    const wanted = (preferredColor || selectedColorsMap[product.id] || '').toLowerCase();
    const color =
      product.colors.find((c) => c.toLowerCase() === wanted) ?? product.colors[0] ?? 'Standard';
    router.push(`/orders/checkout?${new URLSearchParams({ model: product.id, color })}`);
  };

  const handleSendMessage = async (customPrompt?: string) => {
    const textToSend = (customPrompt ?? input).trim();
    if (!textToSend || isLoading) return;

    const userMsg: ChatMessage = { id: getNextId('user'), role: 'user', content: textToSend };

    setMessages((prev) => [...prev, userMsg]);
    if (!customPrompt) setInput('');
    setSelectedChecklist([]);
    setIsLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: textToSend,
          // Dikhaye gaye models bhi bhejte hain taake "ye order kar do" samajh aaye
          history: messages.map((m) => ({
            role: m.role,
            content: m.recommendedProducts?.length
              ? `${m.content}\n[Shown models: ${m.recommendedProducts.map((p) => p.id).join(', ')}]`
              : m.content,
          })),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to get response');
      }

      const matchedProducts = Array.isArray(data.recommendedProductIds)
        ? HAIER_CATALOG.filter((p) =>
            data.recommendedProductIds.some(
              (id: string) => id.toLowerCase() === p.id.toLowerCase()
            )
          )
        : [];

      // Customer ne chat mein order karne ko kaha to seedha order page
      const orderProduct = HAIER_CATALOG.find((p) => p.id === data.orderProductId);
      if (orderProduct) {
        goToOrder(orderProduct, data.orderColor);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: getNextId('assistant'),
          role: 'assistant',
          content: data.reply || 'Please select an option below:',
          stepTitle: data.stepTitle,
          uiType: data.uiType || 'none',
          options: Array.isArray(data.options) ? data.options : [],
          recommendedProducts: matchedProducts,
        },
      ]);
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : 'Something went wrong. Please try again.';
      setMessages((prev) => [
        ...prev,
        { id: getNextId('error'), role: 'assistant', content: `⚠️ ${errorMessage}` },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleChecklistToggle = (label: string) => {
    setSelectedChecklist((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label]
    );
  };

  const handleAddToQuote = (product: HaierProduct) => {
    const color = selectedColorsMap[product.id] || product.colors[0] || 'Standard';
    setQuoteItems((prev) => {
      const exists = prev.some(
        (item) => item.product.id === product.id && item.selectedColor === color
      );
      if (!exists) return [...prev, { product, selectedColor: color, quantity: 1 }];
      return prev.map((item) =>
        item.product.id === product.id && item.selectedColor === color
          ? { ...item, quantity: item.quantity + 1 }
          : item
      );
    });
  };

  const handleRemoveQuoteItem = (index: number) => {
    setQuoteItems((prev) => prev.filter((_, i) => i !== index));
  };

  const totalQuantity = quoteItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = quoteItems.reduce(
    (sum, item) => sum + item.product.price_pkr * item.quantity,
    0
  );

  const handleResetChat = () => {
    setMessages([createWelcomeMessage(getNextId('reset'))]);
    setSelectedChecklist([]);
  };

  const handleGenerateQuoteSummary = () => {
    setIsQuoteOpen(false);
    handleSendMessage(
      `Generate an official summary quotation for: ${quoteItems
        .map((i) => `${i.quantity}x ${i.product.name} (${i.product.id}, ${i.selectedColor})`)
        .join(', ')}`
    );
  };

  return (
    <div className="flex h-dvh flex-col bg-white text-slate-900">
      {/* Header */}
      <header className="border-b">
        <div className="mx-auto flex h-14 max-w-2xl items-center justify-between px-4">
          <h1 className="font-bold">
            <span className="text-blue-700">Haier</span> Assistant
          </h1>

          <div className="flex items-center gap-1">
            <Button variant="ghost" size="sm" onClick={handleResetChat} disabled={isLoading}>
              New chat
            </Button>

            <Sheet open={isQuoteOpen} onOpenChange={setIsQuoteOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" size="sm" className="gap-1.5">
                  <ShoppingBag className="h-4 w-4" />
                  Quote{totalQuantity > 0 && ` (${totalQuantity})`}
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-80 overflow-y-auto p-4">
                <SheetHeader className="mb-4 text-left">
                  <SheetTitle>Your Quote</SheetTitle>
                </SheetHeader>

                {quoteItems.length === 0 ? (
                  <p className="text-sm text-slate-500"> No product is add at right now .</p>
                ) : (
                  <div className="space-y-4">
                    <ul className="divide-y">
                      {quoteItems.map((item, idx) => (
                        <li
                          key={`${item.product.id}-${item.selectedColor}`}
                          className="flex items-start justify-between gap-2 py-3 text-sm"
                        >
                          <div>
                            <p className="font-medium">{item.product.name}</p>
                            <p className="text-xs text-slate-500">
                              {item.product.id} • {item.selectedColor} × {item.quantity}
                            </p>
                            <p>{formatPKR(item.product.price_pkr * item.quantity)}</p>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Remove ${item.product.name}`}
                            onClick={() => handleRemoveQuoteItem(idx)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </li>
                      ))}
                    </ul>

                    <div className="flex justify-between border-t pt-3 font-semibold">
                      <span>Total</span>
                      <span>{formatPKR(totalAmount)}</span>
                    </div>

                    <Button
                      className="w-full bg-blue-700 hover:bg-blue-800"
                      onClick={handleGenerateQuoteSummary}
                      disabled={isLoading}
                    >
                      Generate Quote
                    </Button>
                  </div>
                )}

                <p className="mt-6 text-xs text-slate-500"> pk:03474254046</p>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      {/* Chat */}
      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-2xl space-y-5 px-4 py-6">
          {messages.map((msg, index) => {
            const isLatest = index === messages.length - 1;

            if (msg.role === 'user') {
              return (
                <div key={msg.id} className="flex justify-end">
                  <p className="max-w-[85%] rounded-2xl bg-blue-700 px-4 py-2 text-sm text-white">
                    {msg.content}
                  </p>
                </div>
              );
            }

            return (
              <div key={msg.id} className="space-y-3">
                <p className="whitespace-pre-line text-sm leading-relaxed">{msg.content}</p>

                {/* Products */}
                {msg.recommendedProducts?.map((product) => {
                  const activeColor = selectedColorsMap[product.id] || product.colors[0];

                  return (
                    <div key={product.id} className="space-y-3 rounded-xl border p-4">
                      <div>
                        <h2 className="text-sm font-semibold">{product.name}</h2>
                        <p className="text-xs text-slate-500">{product.id}</p>
                      </div>
                      <p className="text-sm text-slate-600">{product.specs}</p>

                      <div className="flex flex-wrap gap-1.5">
                        {product.colors.map((color) => (
                          <button
                            key={color}
                            type="button"
                            aria-pressed={activeColor === color}
                            onClick={() =>
                              setSelectedColorsMap((prev) => ({ ...prev, [product.id]: color }))
                            }
                            className={pillClass(activeColor === color)}
                          >
                            {color}
                          </button>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-bold">{formatPKR(product.price_pkr)}</span>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            disabled={isLoading}
                            onClick={() =>
                              handleSendMessage(
                                `Show full details & upgrade options for ${product.id}`
                              )
                            }
                          >
                            Details
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleAddToQuote(product)}
                          >
                            Add to Quote
                          </Button>
                          <Button
                            size="sm"
                            className="bg-blue-700 hover:bg-blue-800"
                            onClick={() => goToOrder(product)}
                          >
                            Order Now
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {/* Options: sirf latest message par */}
                {isLatest && msg.uiType && msg.uiType !== 'none' && !!msg.options?.length && (
                  <div className="space-y-3">
                    {msg.stepTitle && (
                      <p className="text-xs font-medium text-slate-500">{msg.stepTitle}</p>
                    )}

                    <div className="flex flex-wrap gap-2">
                      {msg.options.map((opt) => {
                        const isChecklist = msg.uiType === 'checklist';
                        const isChecked = isChecklist && selectedChecklist.includes(opt.label);

                        return (
                          <button
                            key={opt.id}
                            type="button"
                            title={opt.sublabel}
                            aria-pressed={isChecklist ? isChecked : undefined}
                            onClick={() =>
                              isChecklist
                                ? handleChecklistToggle(opt.label)
                                : handleSendMessage(`Selected: ${opt.label}`)
                            }
                            className={pillClass(isChecked)}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>

                    {msg.uiType === 'checklist' && selectedChecklist.length > 0 && (
                      <Button
                        size="sm"
                        className="bg-blue-700 hover:bg-blue-800"
                        onClick={() =>
                          handleSendMessage(
                            `Selected Specifications: ${selectedChecklist.join(', ')}`
                          )
                        }
                      >
                        Find Models ({selectedChecklist.length})
                      </Button>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {isLoading && <p className="animate-pulse text-sm text-slate-400">Typing...</p>}

          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* Input */}
      <footer className="border-t">
        <div className="mx-auto max-w-2xl space-y-2 px-4 py-3">
          {messages.length === 1 && (
            <div className="flex gap-2 overflow-x-auto">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => handleSendMessage(prompt)}
                  className={`shrink-0 ${pillClass(false)}`}
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex gap-2"
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder=" Ask something ...am here for help i can help  ."
              disabled={isLoading}
              className="h-11 rounded-full px-4"
            />
            <Button
              type="submit"
              aria-label="Send"
              disabled={isLoading || !input.trim()}
              className="h-11 w-11 shrink-0 rounded-full bg-blue-700 hover:bg-blue-800"
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </footer>
    </div>
  );
}