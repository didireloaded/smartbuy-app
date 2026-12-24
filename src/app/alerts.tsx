import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useStore } from '@/data/store';
import { space } from '@/theme';
import { Settings } from '@/ui/icons';
import { Block, Failed, Header, Note, Row, T, Title, Waiting } from '@/ui/kit';
import { useNews } from '@/ui/news';
import { Page } from '@/ui/page';
const GROUPS = [['first', 'Do first'], ['you', 'For you'], ['shops', 'At the shops']] as const;
export default function Alerts() {
  const { preview, hearts, readNews } = useStore(), { news, unread } = useNews(), known = preview !== 'loading' && preview !== 'error', ids = news.map((n) => n.id).join('|');
  // What was new on opening stays marked for this visit.
  const [fresh] = useState(() => unread.map((n) => n.id));
  useEffect(() => { if (known) readNews(ids ? ids.split('|') : []); }, [known, ids]); // eslint-disable-line react-hooks/exhaustive-deps -- readNews is a new function on every render.
  return (
    <Page header={<Header title="Alerts" sub="Your budget, favourites and what’s on" />}>
      {preview === 'loading' ? <Waiting rows /> : preview === 'error' ? <Failed what="Your alerts" /> : <>
        {preview === 'offline' ? <Note>You’re offline. These are from your last visit.</Note> : null}
        {GROUPS.map(([when, name]) => { const rows = news.filter((n) => n.when === when); return rows.length ? <View key={when} style={{ gap: space.s }}><Title>{name}</Title><Block>{rows.map((n) => <Row key={n.id} icon={n.icon} label={n.label} note={n.note} over={n.over} fresh={fresh.includes(n.id)} onPress={n.go} />)}</Block></View> : null; })}
        {news.length ? null : <T soft style={{ textAlign: 'center', padding: space.xl }}>Every alert is turned off.</T>}
        <View style={{ gap: space.s }}>
          <Block><Row icon={Settings} label="Choose your alerts" onPress={() => router.push('/settings')} /></Block>
          {hearts.length ? null : <T size="small" soft style={{ paddingHorizontal: space.xs }}>Save a special with the heart and it shows here.</T>}
        </View>
      </>}
    </Page>
  );
}
