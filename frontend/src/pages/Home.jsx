import { useNavigate } from 'react-router-dom';

const Home = () => {
  const navigate = useNavigate();

  return (
    <div style={{ margin: 0, padding: 0, width: '100%', maxWidth: '100%' }}>
      <style>{`
        body, html {
          margin: 0;
          padding: 0;
        }
        .title-logo {
          color: black;
          text-decoration: none;
          font-size: 42px;
          font-family: "broadway";
          padding: 0;
          margin: 0;
          top: 0;
        }
        .title-logo:hover {
          color: blue;
          text-decoration: none;
        }
        .title {
          background-color: #ffffff;
          padding: 0px;
          border-bottom: 3px solid #f39c12;
        }
        .header1 {
          color: #AA0000;
          font-size: 19px;
          font-family: Arial;
          font-weight: bold;
          margin-top: 5px;
          text-align: center;
          margin-bottom: -5px;
        }
        .header2 {
          font-size: 12px;
          color: #004466;
          font-family: Tahoma;
          text-align: center;
        }
        #notices::-webkit-scrollbar {
          width: 3px;
        }
        #notices::-webkit-scrollbar-track {
          -webkit-box-shadow: inset 0 0 6px rgba(0,0,0,0.3);
          -webkit-border-radius: 10px;
          border-radius: 3px;
        }
        #notices::-webkit-scrollbar-thumb {
          -webkit-border-radius: 10px;
          border-radius: 10px;
          background-color: blue;
        }
      `}</style>

      {/* RGUKT Header - Exact match from cmsrkv.rgukt.in */}
      <div className="container-fluid">
        <div className="title">
          <div className="row" style={{ padding: '0px', margin: '0px' }}>
            <div className="col-12" style={{ padding: '12px 20px', display: 'flex', alignItems: 'center' }}>
              <img
                src="https://cmsrkv.rgukt.in/assets/img/rguktlogo.png"
                alt="logo"
                align="left"
                className="title-logo"
                width="60"
                style={{ marginTop: '-5px' }}
              />
              <div style={{ flex: 1 }}>
                <div className="header1">
                  Rajiv Gandhi University of Knowledge Technologies-Andhra Pradesh
                </div>
                <div className="header2" style={{ fontSize: '15px', fontWeight: 'bold' }}>
                  <strong>RK Valley Campus</strong>
                </div>
                <div className="header2">
                  (Established by the Govt. of Andhra Pradesh and recognized as per Section 2(f), 12(B) of UGC Act, 1956)
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Title Bar - Exact match "Campus Management System" with login button */}
      <div className="row">
        <p>
          <h2 align="center" style={{ color: '#1e3a8a', padding: '12px 0' }}>
            Fee Management System
            <a
              className="btn btn-primary mt-2 float-lg-end"
              href="#"
              onClick={(e) => { e.preventDefault(); navigate('/login'); }}
              style={{ background: '#0d6efd', color: 'white', padding: '8px 16px', borderRadius: '3px', textDecoration: 'none', marginRight: '20px', border: 'none', fontSize: '13px', cursor: 'pointer' }}
            >
              Go to Login
            </a>
          </h2>
        </p>
      </div>

      {/* Notice Board Section - Exact match structure */}
      <div className="d-flex flex-column p-2 align-items-center" style={{ margin: 0 }}>
        <div className="panel panel-default col-12">
          <div className="panel-heading p-2" style={{ backgroundColor: '#004466', color: '#fff' }}>
            <b>Updates</b>
          </div>
          <div className="col-lg-11">
            <div className="panel-body">
              <br />
              <div className="row" style={{ marginBottom: '15%' }}>
                <div className="col-lg-12">
                  <div className="panel panel-default">
                    <div className="panel-body">
                      <h3>Notice board</h3>
                      <p>*click on title to expand the notice</p>
                      <div className="list-group" style={{ height: '70vh', overflowY: 'auto' }} id="notices">
                        <div style={{ padding: '20px', textAlign: 'center', color: '#666' }}>
                          <p>No new notices at this time.</p>
                          <p style={{ fontSize: '12px', color: '#999' }}>*Notice board functionality coming soon*</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
