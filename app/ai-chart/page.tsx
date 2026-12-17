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
import {
  AlertCircle,
  ArrowDown,
  Bot,
  BrainCircuit,
  Check,
  FileText,
  Info,
  Loader2,
  Phone,
  Plus,
  RotateCcw,
  Send,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Trash2,
} from 'lucide-react';

interface InteractiveOption {
  id: string;
  label: string;
  sublabel?: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  isError?: boolean;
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
  content:
    'Assalam-o-Alaikum! Search, compare, and buy Haier appliances right here—chat with SmartElectro AI in any language.',
  stepTitle: 'Choose a category to get started',
  uiType: 'radio',
  options: CATEGORY_OPTIONS,
});

const QUICK_PROMPTS = ['1.5 Ton Solar AC', 'Best Selling Fridge', '55 Inch 4K TV'];

const formatPKR = (amount: number) => `PKR ${amount.toLocaleString()}`;

const pillClass = (active: boolean) =>
  `inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-all duration-150 ${
    active
      ? 'border-blue-600 bg-blue-600 text-white shadow-sm shadow-blue-600/20'
      : 'border-slate-200 bg-white text-slate-700 hover:border-blue-600 hover:bg-blue-50/50 hover:text-blue-700'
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
  const [showScrollBottom, setShowScrollBottom] = useState(false);

  const mainRef = useRef<HTMLElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messageCounterRef = useRef(1);

  const scrollToBottom = (behavior: ScrollBehavior = 'smooth') => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  };

  useEffect(() => {
    scrollToBottom('smooth');
  }, [messages, isLoading]);

  const handleScroll = () => {
    const el = mainRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollBottom(distanceFromBottom > 180);
  };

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
        {
          id: getNextId('error'),
          role: 'assistant',
          content: errorMessage,
          isError: true,
        },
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
    <div className="flex h-dvh flex-col bg-slate-50/70 text-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-600/20">
              <Bot className="h-5 w-5" strokeWidth={2} />
            </div>
            <div>
              <h1 className="text-sm font-semibold leading-tight tracking-tight text-slate-900 sm:text-base">
                <span className="text-blue-700">Haier</span> Assistant
              </h1>
              <p className="text-xs text-slate-500">Shahmeer Electronics • SmartElectro AI</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              className="gap-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              onClick={handleResetChat}
              disabled={isLoading}
            >
              <RotateCcw className="h-4 w-4" />
              <span className="hidden sm:inline">New chat</span>
            </Button>

            <Sheet open={isQuoteOpen} onOpenChange={setIsQuoteOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1.5 border-slate-200 bg-white shadow-xs hover:border-blue-600 hover:text-blue-700"
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>Quote</span>
                  {totalQuantity > 0 && (
                    <span className="ml-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-600 px-1.5 text-[11px] font-semibold text-white">
                      {totalQuantity}
                    </span>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="flex w-full flex-col p-0 sm:max-w-sm">
                <SheetHeader className="border-b border-slate-200 px-5 py-4 text-left">
                  <SheetTitle className="flex items-center gap-2 text-base">
                    <ShoppingBag className="h-4 w-4 text-blue-600" />
                    Your Quote
                  </SheetTitle>
                </SheetHeader>

                <div className="flex-1 overflow-y-auto px-5 py-4">
                  {quoteItems.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                        <ShoppingBag className="h-5 w-5" />
                      </div>
                      <p className="text-sm font-medium text-slate-700">Your quote is empty</p>
                      <p className="mt-1 text-xs text-slate-500">
                        Add recommended products from the chat to build a quotation.
                      </p>
                    </div>
                  ) : (
                    <ul className="divide-y divide-slate-100">
                      {quoteItems.map((item, idx) => (
                        <li
                          key={`${item.product.id}-${item.selectedColor}`}
                          className="flex items-start justify-between gap-3 py-3.5 text-sm"
                        >
                          <div className="min-w-0 flex-1 space-y-0.5">
                            <p className="truncate font-medium text-slate-900">
                              {item.product.name}
                            </p>
                            <p className="text-xs text-slate-500">
                              {item.product.id} • {item.selectedColor} × {item.quantity}
                            </p>
                            <p className="pt-0.5 text-sm font-semibold text-blue-700">
                              {formatPKR(item.product.price_pkr * item.quantity)}
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 shrink-0 text-slate-400 hover:bg-red-50 hover:text-red-600"
                            aria-label={`Remove ${item.product.name}`}
                            onClick={() => handleRemoveQuoteItem(idx)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="space-y-3 border-t border-slate-200 bg-slate-50/80 px-5 py-4">
                  {quoteItems.length > 0 && (
                    <>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-600">Estimated Total</span>
                        <span className="text-base font-bold text-slate-900">
                          {formatPKR(totalAmount)}
                        </span>
                      </div>

                      <Button
                        className="w-full gap-2 bg-blue-600 font-medium text-white hover:bg-blue-700"
                        onClick={handleGenerateQuoteSummary}
                        disabled={isLoading}
                      >
                        <FileText className="h-4 w-4" />
                        Generate Quote Summary
                      </Button>
                    </>
                  )}

                  <div className="flex items-center justify-center gap-1.5 pt-1 text-xs text-slate-500">
                    <Phone className="h-3.5 w-3.5" />
                    <span>PK: 0347 4254046</span>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      {/* Chat Area */}
      <main
        ref={mainRef}
        onScroll={handleScroll}
        className="relative flex-1 overflow-y-auto scroll-smooth"
      >
        <div className="mx-auto max-w-3xl space-y-6 px-4 py-6 sm:py-8">
          {messages.map((msg, index) => {
            const isLatest = index === messages.length - 1;

            if (msg.role === 'user') {
              return (
                <div key={msg.id} className="flex justify-end">
                  <div className="max-w-[85%] rounded-2xl rounded-br-md bg-blue-600 px-4 py-2.5 text-sm leading-relaxed text-white shadow-sm shadow-blue-600/15">
                    {msg.content}
                  </div>
                </div>
              );
            }

            return (
              <div key={msg.id} className="flex items-start gap-3">
                {/* Assistant Avatar */}
                <div
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border ${
                    msg.isError
                      ? 'border-red-200 bg-red-50 text-red-600'
                      : 'border-blue-100 bg-blue-50 text-blue-600'
                  }`}
                >
                  {msg.isError ? (
                    <AlertCircle className="h-4 w-4" />
                  ) : (
               <BrainCircuit className="h-4 w-4 text-blue-600" />
                  )}
                </div>

                <div className="min-w-0 flex-1 space-y-3.5">
                  {/* Message Bubble */}
                  <div
                    className={`rounded-2xl rounded-tl-md border px-4 py-3 text-sm leading-relaxed shadow-xs ${
                      msg.isError
                        ? 'border-red-200 bg-red-50 text-red-700'
                        : 'border-slate-200/80 bg-white text-slate-800'
                    }`}
                  >
                    <p className="whitespace-pre-line">{msg.content}</p>
                  </div>

                  {/* Recommended Products */}
                  {msg.recommendedProducts && msg.recommendedProducts.length > 0 && (
                    <div className="grid gap-3">
                      {msg.recommendedProducts.map((product) => {
                        const activeColor = selectedColorsMap[product.id] || product.colors[0];

                        return (
                          <div
                            key={product.id}
                            className="group space-y-3.5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs transition-all duration-200 hover:border-blue-200 hover:shadow-md hover:shadow-slate-200/60"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div>
                                <h2 className="text-sm font-semibold text-slate-900 sm:text-base">
                                  {product.name}
                                </h2>
                                <p className="mt-0.5 text-xs font-medium text-slate-500">
                                  Model: {product.id}
                                </p>
                              </div>
                              <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-sm font-bold text-blue-700">
                                {formatPKR(product.price_pkr)}
                              </span>
                            </div>

                            <p className="text-sm leading-relaxed text-slate-600">
                              {product.specs}
                            </p>

                            {/* Color Selector */}
                            {product.colors.length > 0 && (
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="mr-1 text-xs font-medium text-slate-500">
                                  Finish:
                                </span>
                                {product.colors.map((color) => (
                                  <button
                                    key={color}
                                    type="button"
                                    aria-pressed={activeColor === color}
                                    onClick={() =>
                                      setSelectedColorsMap((prev) => ({
                                        ...prev,
                                        [product.id]: color,
                                      }))
                                    }
                                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                                      activeColor === color
                                        ? 'border-blue-600 bg-blue-600 text-white'
                                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-500 hover:text-blue-700'
                                    }`}
                                  >
                                    {activeColor === color && <Check className="h-3 w-3" />}
                                    {color}
                                  </button>
                                ))}
                              </div>
                            )}

                            {/* Card Actions */}
                            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-3">
                              <Button
                                size="sm"
                                variant="ghost"
                                className="gap-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                                disabled={isLoading}
                                onClick={() =>
                                  handleSendMessage(
                                    `Show full details & upgrade options for ${product.id}`
                                  )
                                }
                              >
                                <Info className="h-3.5 w-3.5" />
                                Details
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="gap-1.5 border-slate-200 hover:border-blue-600 hover:text-blue-700"
                                onClick={() => handleAddToQuote(product)}
                              >
                                <Plus className="h-3.5 w-3.5" />
                                Add to Quote
                              </Button>
                              <Button
                                size="sm"
                                className="gap-1.5 bg-blue-600 text-white hover:bg-blue-700"
                                onClick={() => goToOrder(product)}
                              >
                                <ShoppingCart className="h-3.5 w-3.5" />
                                Order Now
                              </Button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Interactive Options: Only on latest message */}
                  {isLatest && msg.uiType && msg.uiType !== 'none' && !!msg.options?.length && (
                    <div className="space-y-2.5 pt-0.5">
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
                              {isChecked && <Check className="h-3.5 w-3.5" />}
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>

                      {msg.uiType === 'checklist' && selectedChecklist.length > 0 && (
                        <Button
                          size="sm"
                          className="mt-1 gap-1.5 bg-blue-600 text-white hover:bg-blue-700"
                          onClick={() =>
                            handleSendMessage(
                              `Selected Specifications: ${selectedChecklist.join(', ')}`
                            )
                          }
                        >
                              <BrainCircuit className="h-4 w-4 text-blue-600" />
                          Find Models ({selectedChecklist.length})
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {/* Loading Indicator */}
          {isLoading && (
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-blue-600">
                 <BrainCircuit className="h-4 w-4 text-blue-600" />
              </div>
              <div className="inline-flex items-center gap-2 rounded-2xl rounded-tl-md border border-slate-200/80 bg-white px-4 py-3 text-sm text-slate-500 shadow-xs">
                <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                <span>SmartElectro AI is thinking…</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Scroll to Bottom Button */}
        {showScrollBottom && (
          <div className="sticky bottom-3 flex justify-center pointer-events-none">
            <Button
              type="button"
              size="icon"
              variant="outline"
              aria-label="Scroll to bottom"
              onClick={() => scrollToBottom('smooth')}
              className="pointer-events-auto h-9 w-9 rounded-full border-slate-200 bg-white/95 text-slate-600 shadow-md backdrop-blur hover:bg-slate-50 hover:text-blue-700"
            >
              <ArrowDown className="h-4 w-4" />
            </Button>
          </div>
        )}
      </main>

      {/* Footer Input */}
      <footer className="sticky bottom-0 z-20 border-t border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto max-w-3xl space-y-2.5 px-4 py-3">
          {messages.length === 1 && (
            <div className="flex gap-2 overflow-x-auto pb-0.5">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => handleSendMessage(prompt)}
                  className={`shrink-0 ${pillClass(false)}`}
                >
                  <BrainCircuit className="h-4 w-4 text-blue-600" />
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
            className="flex items-center gap-2"
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about ACs, refrigerators, TVs, prices, or specs…"
              disabled={isLoading}
              className="h-11 rounded-full border-slate-200 bg-slate-50/80 px-4 text-sm transition-colors focus-visible:bg-white focus-visible:ring-blue-600/30"
            />
            <Button
              type="submit"
              size="icon"
              aria-label="Send message"
              disabled={isLoading || !input.trim()}
              className="h-11 w-11 shrink-0 rounded-full bg-blue-600 text-white shadow-sm transition-all hover:bg-blue-700 active:scale-95 disabled:opacity-50"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </form>
        </div>
      </footer>
    </div>
  );
}