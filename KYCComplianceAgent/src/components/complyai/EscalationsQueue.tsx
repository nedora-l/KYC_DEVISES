"use client";

import React, { useEffect, useState } from 'react';
import type { EscalationItem, CustomerApplication } from '@/lib/complyai-types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

interface EscalationsQueueProps {
  onApplicationUpdate?: (updatedApplication: CustomerApplication) => void;
}

export function EscalationsQueue({ onApplicationUpdate }: EscalationsQueueProps) {
  const [items, setItems] = useState<EscalationItem[]>([]);
  const [comments, setComments] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchItems() {
      setIsLoading(true);
      try {
        const res = await fetch('/api/escalations', { cache: 'no-store' });
        const json = await res.json();
        setItems(json.items ?? []);
      } catch (e) {
        console.error('Failed to load escalations', e);
        setItems([]);
      }
      setIsLoading(false);
    }
    fetchItems();
  }, []);

  const handleDecision = async (applicationId: string, type: 'Approve' | 'Reject' | 'RequestMoreInfo') => {
    const comment = comments[applicationId];
    try {
      const res = await fetch('/api/escalations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ applicationId, type, comment, actor: 'Admin' })
      });
      const json = await res.json();
      // Refresh list
      const refreshedRes = await fetch('/api/escalations', { cache: 'no-store' });
      const refreshedJson = await refreshedRes.json();
      setItems(refreshedJson.items ?? []);
      const updatedApplication: CustomerApplication | undefined = json.result?.updatedApplication;
      if (updatedApplication && onApplicationUpdate) onApplicationUpdate(updatedApplication);
    } catch (e) {
      console.error('Failed to resolve escalation', e);
    }
  };

  return (
    <Card className="w-full shadow-lg">
      <CardHeader>
        <CardTitle className="text-2xl">Escalations Queue</CardTitle>
        <CardDescription>Review and resolve automatically escalated applications.</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <p className="text-muted-foreground">Loading escalations…</p>
        ) : items.length === 0 ? (
          <p className="text-muted-foreground">No escalations pending.</p>
        ) : (
          <div className="space-y-4">
            {items.map(item => (
              <div key={`${item.applicationId}-${item.createdAt}`} className="border rounded-md p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">{item.customerName}</h3>
                    <p className="text-sm text-muted-foreground">Reason: {item.reason} · Created: {new Date(item.createdAt).toLocaleString()}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={item.priority === 'High' ? 'destructive' : item.priority === 'Medium' ? 'secondary' : 'outline'}>{item.priority}</Badge>
                    <Badge variant="outline">Status: {item.status}</Badge>
                  </div>
                </div>
                {item.details && <p className="text-sm mt-2">{item.details}</p>}
                <Separator className="my-3" />
                <Textarea
                  placeholder="Add reviewer comment (required for RequestMoreInfo)"
                  value={comments[item.applicationId] || ''}
                  onChange={(e) => setComments(prev => ({ ...prev, [item.applicationId]: e.target.value }))}
                />
                <div className="flex gap-2 mt-3">
                  <Button variant="default" onClick={() => handleDecision(item.applicationId, 'Approve')}>Approve</Button>
                  <Button variant="destructive" onClick={() => handleDecision(item.applicationId, 'Reject')}>Reject</Button>
                  <Button variant="outline" onClick={() => handleDecision(item.applicationId, 'RequestMoreInfo')}>Request More Info</Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}