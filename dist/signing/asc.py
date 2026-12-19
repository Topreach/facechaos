import json,time,urllib.request,jwt
KEY_ID="UG9UL5827H"
ISSUER="fc6554d6-a8a2-4210-8bc9-82d7129a5df2"
P8=r"C:\Users\DELL\Downloads\AuthKey_UG9UL5827H.p8"
API="https://api.appstoreconnect.apple.com"

def _server_now():
    """Use Apple's Date header so a skewed local clock cannot reject the token."""
    try:
        r=urllib.request.urlopen(urllib.request.Request(API+"/v1/apps",method="HEAD"),timeout=10)
        import email.utils
        return int(email.utils.parsedate_to_datetime(r.headers["Date"]).timestamp())
    except Exception:
        return int(time.time())-120

def token():
    key=open(P8,'rb').read()
    now=_server_now()
    return jwt.encode({"iss":ISSUER,"iat":now-60,"exp":now+1200,"aud":"appstoreconnect-v1"},key,algorithm="ES256",headers={"kid":KEY_ID,"alg":"ES256","typ":"JWT"})

def call(method,path,body=None):
    req=urllib.request.Request(API+path,
        data=json.dumps(body).encode() if body else None,
        headers={"Authorization":"Bearer "+token(),"Content-Type":"application/json"},method=method)
    try:
        r=urllib.request.urlopen(req)
        t=r.read()
        return r.status,json.loads(t) if t else {}
    except urllib.error.HTTPError as e:
        try: return e.code,json.loads(e.read())
        except Exception: return e.code,{"raw":str(e)}

if __name__=="__main__":
    import sys
    s,r=call(sys.argv[1] if len(sys.argv)>1 else "GET",sys.argv[2] if len(sys.argv)>2 else "/v1/apps")
    print(s,json.dumps(r)[:3000])
