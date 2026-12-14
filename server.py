import calendar, concurrent.futures, datetime, json, os, urllib.request, urllib.error
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler

QUERY = '''query RewardSeatAvailability($request: RewardSeatAvailabilityRequestInput!) { rewardSeatAvailability(request: $request) { pointsDays { date seats { awardEconomy { cabinPointsValue price currency isSaverAward cabinClassSeatCount cabinClassSeatCountString } awardPremium { cabinPointsValue price currency isSaverAward cabinClassSeatCount cabinClassSeatCountString } awardUpperClass { cabinPointsValue price currency isSaverAward cabinClassSeatCount cabinClassSeatCountString } } } month year } }'''
URL='https://www.virginatlantic.com/reward-flight-finder/api/graphql'

import http.cookiejar, threading, time, sqlite3
SESSION_LOCK=threading.Lock()
CACHE={}
OPENER=None
class NoRedirect(urllib.request.HTTPRedirectHandler):
 def redirect_request(self,*args): return None

def session():
 global OPENER
 if OPENER is None:
  jar=http.cookiejar.CookieJar()
  candidate=urllib.request.build_opener(urllib.request.HTTPCookieProcessor(jar),NoRedirect())
  candidate.addheaders=[('User-Agent','PointsCompass/0.3 (reward availability prototype)'),('Accept','text/html,application/json')]
  for url in ['https://www.virginatlantic.com/','https://www.virginatlantic.com/reward-flight-finder']:
   with candidate.open(url,timeout=25) as response: response.read()
  OPENER=candidate
 return OPENER

def fetch_airport(origin, destination, year, month):
    body={'query':QUERY,'variables':{'request':{'slice':{'origin':origin,'destination':destination,'departure':f'{year:04d}-{month:02d}-01'},'years':[year],'months':[calendar.month_name[month].upper()]}}}
    req=urllib.request.Request(URL,data=json.dumps(body).encode(),headers={'Content-Type':'application/json','Accept':'application/json','Origin':'https://www.virginatlantic.com','Referer':'https://www.virginatlantic.com/reward-flight-finder'},method='POST')
    with SESSION_LOCK:
     with session().open(req,timeout=25) as res: return json.load(res)

CITY_AIRPORTS={'LON':['LHR','LGW','LCY','LTN','STN','SEN'],'NYC':['JFK','EWR','LGA']}
UNSUPPORTED=set()
def fetch(origin, destination, year, month):
    combined=[]
    for start in CITY_AIRPORTS.get(origin,[origin]):
        for end in CITY_AIRPORTS.get(destination,[destination]):
            if start==end or (start,end) in UNSUPPORTED: continue
            payload=fetch_airport(start,end,year,month)
            errors=payload.get('errors',[])
            if errors:
                if all(e.get('extensions',{}).get('code')=='REWARD_SEAT_UNSUPPORTED_ROUTE' for e in errors):
                    UNSUPPORTED.add((start,end)); continue
                raise ValueError('Virgin could not retrieve '+start+'–'+end)
            data=(payload.get('data') or {}).get('rewardSeatAvailability') or []
            for month_data in data if isinstance(data,list) else [data]:
                for day in month_data.get('pointsDays',[]):
                    day['origin']=start; day['destination']=end
                combined.append(month_data)
    return {'data':{'rewardSeatAvailability':combined}}

class Handler(SimpleHTTPRequestHandler):
 def do_POST(self):
    if self.path!='/search': self.send_error(404); return
    try:
        content=json.loads(self.rfile.read(min(int(self.headers.get('Content-Length','0')),4096)))
        origin=content['origin']; destination=content['destination']
        if any(len(x)!=3 or not x.isascii() or not x.isalpha() for x in [origin,destination]) or origin==destination: raise ValueError('Invalid route')
        cache_key=(origin,destination)
        cached=CACHE.get(cache_key)
        if cached and time.time()-cached[0]<300:
            self.send_response(200); self.send_header('Content-Type','application/json'); self.end_headers(); self.wfile.write(json.dumps(cached[1]).encode()); return
        now=datetime.date.today(); months=[((now.year*12+now.month-1+i)//12,(now.year*12+now.month-1+i)%12+1) for i in range(12)]
        result=[]; errors=[]
        with concurrent.futures.ThreadPoolExecutor(max_workers=1) as executor:
            futures={executor.submit(fetch,origin,destination,y,m):(y,m) for y,m in months}
            for future in concurrent.futures.as_completed(futures):
                y,m=futures[future]
                try:
                    payload=future.result()
                    if payload.get('errors'): raise ValueError('Virgin returned a search error')
                    data=payload.get('data',{}).get('rewardSeatAvailability')
                    if not data: raise ValueError('No availability data returned')
                    result.extend(data if isinstance(data, list) else [data])
                except Exception as e: errors.append({'month':f'{y:04d}-{m:02d}','error':str(e)[:150]})
        payload={'source':'virgin-reward-checker','scope':'virgin-operated','months':result,'errors':errors,'checkedAt':datetime.datetime.now(datetime.timezone.utc).isoformat()}
        if result: CACHE[cache_key]=(time.time(),payload)
        self.send_response(200 if result else 502); self.send_header('Content-Type','application/json'); self.end_headers(); self.wfile.write(json.dumps(payload).encode())
    except Exception as e:
        self.send_response(400); self.end_headers(); self.wfile.write(str(e).encode())

if __name__=='__main__':
 os.chdir(os.path.dirname(os.path.abspath(__file__)))
 port=int(os.environ.get('POINTS_PORT','8767'))
 print(f'Open http://127.0.0.1:{port}/app.html',flush=True)
 ThreadingHTTPServer(('127.0.0.1',port),Handler).serve_forever()
