import { Alert, Box, Button, Card, CardActions, CardContent, Chip, FormControl, Grid, Input, InputLabel, Select, SelectProps, Tooltip, Typography } from "@mui/material";
import dayjs from "dayjs";
import 'dayjs/locale/id'
import { useCallback, useEffect, useState } from "react";
import { DataGrid, GridActionsCellItem, GridColDef, GridRowSelectionModel, GridRowSpacingParams, useGridApiRef } from "@mui/x-data-grid";
import NiArrowDown from "@/icons/nexture/ni-arrow-down";
import NiArrowUp from "@/icons/nexture/ni-arrow-up";
import NiFilterPlus from "@/icons/nexture/ni-filter-plus";
import NiChevronLeftRightSmall from "@/icons/nexture/ni-chevron-left-right-small";
import NiEllipsisVertical from "@/icons/nexture/ni-ellipsis-vertical";
import NiFilter from "@/icons/nexture/ni-filter";
import NiEyeInactive from "@/icons/nexture/ni-eye-inactive";
import NiCross from "@/icons/nexture/ni-cross";
import NiCols from "@/icons/nexture/ni-cols";
import NiBinEmpty from "@/icons/nexture/ni-bin-empty";
import NiChevronDownSmall from "@/icons/nexture/ni-chevron-down-small";
import NiSearch from "@/icons/nexture/ni-search";
import NiArrowLeft from "@/icons/nexture/ni-arrow-left";
import { useUserContext } from "@/hooks/use-user";
import NiCrossSquare from "@/icons/nexture/ni-cross-square";
import DeleteConfirmation from "@/components/dialog/delete-confirmation";
import { useNavigate } from "react-router-dom";
import axios from "@/api/axios";
import ApiEndpoint from "@/api/api-endpoint";
import NiPlus from "@/icons/nexture/ni-plus";
import NiPen from "@/icons/nexture/ni-pen";
import ScannerDialog from "@/components/dialog/scanner-dialog";
import NiCamera from "@/icons/nexture/ni-camera";
import NiFloppyDisk from "@/icons/nexture/ni-floppy-disk";

interface Item {
  id: string
  number: string
  barcode: string
  tube_content_type: {
    id: string
    code: string
    name: string
  }
  tube_owner: "DM" | "Non DM"
}

interface DataType {
  id: string
  site: {
    id: string
    name: string
  }
  supplier: {
    id: string
    code: string
    name: string
  },
  date: string
  transaction_type: "refill" | "fixing" | "in" | "out" | "retur"
  tube_status: "filled" | "empty" | "broken",
  note: string
  items: Item[],
};

interface DialogProps {
	data: DataType
  onBack: () => void
  onRefresh: () => void
}

export default function DetailSupplierTransaction({ data, onBack, onRefresh }: DialogProps) {
  const { checkPermission } = useUserContext()
  const [rowSelectionModel, setRowSelectionModel] = useState<GridRowSelectionModel>({
    type: "include",
    ids: new Set(),
  });
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 10,
  });

  const getRowSpacing = useCallback((params: GridRowSpacingParams) => {
    return {
      top: params.isFirstVisible ? 0 : 5,
      bottom: 5,
    };
  }, []);

  const [detailData, setDetailData] = useState<DataType>(data);
  const apiRef = useGridApiRef();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [openAdd, setOpenAdd] = useState(false);
  const [scanPaused, setScanPaused] = useState(true);
  const [barcodes, setBarcodes] = useState<{ id: string, value: string }[]>([]);
  const [manualBarcode, setManualBarcode] = useState<string>("");
  const [errorBarcodes, setErrorBarcodes] = useState<{ barcode: string, message: string }[]>([]);

  useEffect(() => {
    data && setDetailData(data)
  }, [])

  const checkBarcodeExists = (barcode: string) => {
    return barcodes.findIndex(item => item.value === barcode) === -1 ? false : true
  }

  const setScanResult = (result: string) => {
    if (!checkBarcodeExists(result)) {
      setBarcodes(prev => [...prev, { id: crypto.randomUUID().toString(), value: result }])
    }
  }

  const deleteBarcode = (id: string) => {
    setBarcodes([...barcodes.filter((item) => item.id !== id)])
  }

  const getData = () => {
    setIsLoading(true)
    axios.get(ApiEndpoint.SUPPLIER_TRANSACTION + "/" + detailData.id)
    .then(res => {
      setDetailData(res.data.data)
    })
    .catch(err => {
      let errData = err?.response?.data
      setErrorMessage(errData?.message)
    })
    .finally(() => setIsLoading(false))
  }

  const doDelete = (id: string) => {
    setDeleteId(id);
    setDeleteDialogOpen(true);
  }

  const deleteRow = () => {
    setIsLoading(true)
    axios.delete(ApiEndpoint.SUPPLIER_TRANSACTION + "/" + detailData.id + "/" + deleteId)
    .then (() => {
      getData()
      onRefresh()
    })
    .catch(err => {
      let errData = err?.response?.data
      setErrorMessage(errData?.message)
    })
    .finally(() => setIsLoading(false))
  }

  const addItem = () => {
    setIsLoading(true)
    setErrorBarcodes([])
    axios.post(ApiEndpoint.SUPPLIER_TRANSACTION + "/" + detailData.id + "/add-item", {
      barcodes: barcodes.map(item => item.value)
    })
    .then(() => {
      setBarcodes([])
      setManualBarcode("")
      setErrorBarcodes([])
      setErrorMessage(null)
      getData()
      onRefresh()
    })
    .catch(err => {
      let errData = err?.response?.data
      setErrorMessage(errData?.message);
      errData?.data && setErrorBarcodes(errData.data)
    })
    .finally(() => setIsLoading(false))
  }

  const columns: GridColDef<(typeof detailData.items)[number]>[] = [
    { field: "id", headerName: "ID", width: 90, filterable: false },
    {
      field: "number",
      headerName: "Nomor",
      editable: false,
      flex: 1,
    },
    {
      field: "barcode",
      headerName: "Barcode",
      editable: false,
      flex: 1,
    },
    {
      field: "tube_content_type",
      headerName: "Isi",
      editable: false,
      valueGetter: (_, row) => `${row.tube_content_type.code} - ${row.tube_content_type.name}`,
      flex: 1,
    },
    {
      field: "tube_owner",
      headerName: "Pemilik",
      editable: false,
      flex: 1,
    },
    {
      field: "actions",
      headerName: "Aksi",
      type: "actions",
      minWidth: 80,
      align: "right",
      headerAlign: "right",
      getActions: (params) => [
        checkPermission([], ['update-supplier-transaction']) ? <GridActionsCellItem
          key={1}
          icon={<NiCrossSquare size="medium" />}
          label="Hapus"
          onClick={() => doDelete(params.row.id)}
          showInMenu
        /> : <></>,
      ],
    },
  ];

	return (
    <Grid container spacing={5}>
      <DeleteConfirmation setOpen={setDeleteDialogOpen} open={deleteDialogOpen} onConfirm={deleteRow} />
      {!scanPaused && (
        <ScannerDialog allowMultiple={true} scanPaused={scanPaused} setScanPaused={setScanPaused} setScanResult={setScanResult} />
      )}
      <Grid size={12}>
        <Box className="flex items-center gap-5">
          <Tooltip title="Kembali">
            <Button
              className="icon-only surface-standard flex-none"
              size="medium"
              color="grey"
              variant="surface"
              startIcon={<NiArrowLeft size={"medium"} />}
              onClick={() => onBack()}
            />
          </Tooltip>
          <Typography variant="h1" component="h1" className="mb-0">
            Transaksi Supplier
          </Typography>
        </Box>
      </Grid>
      {errorMessage && (
        <Grid size={12}>
          <Alert color="error" icon={<NiCrossSquare />} >
            {errorMessage}
          </Alert>
        </Grid>
      )}
      <Grid size={12}>
        <Card>
          <CardContent>
            <Grid container spacing={2}>
              <Grid size={{ xs: 6, md: 4}}>
                Tanggal :
              </Grid>
              <Grid size={{ xs: 6, md: 8}}>
                {dayjs(data?.date).locale('id').format("DD MMMM YYYY HH:mm")}
              </Grid>
              <Grid size={{ xs: 6, md: 4}}>
                Cabang :
              </Grid>
              <Grid size={{ xs: 6, md: 8}}>
                {data?.site.name}
              </Grid>
              <Grid size={{ xs: 6, md: 4}}>
                Supplier :
              </Grid>
              <Grid size={{ xs: 6, md: 8}}>
                {data?.supplier?.code} - {data?.supplier?.name}
              </Grid>
              <Grid size={{ xs: 6, md: 4}}>
                Masuk/Keluar :
              </Grid>
              <Grid size={{ xs: 6, md: 8}}>
                {data?.transaction_type == 'refill' && 'Isi Ulang'}
                {data?.transaction_type == 'fixing' && 'Perbaikan'}
                {data?.transaction_type == 'in' && 'Masuk'}
                {data?.transaction_type == 'out' && 'Keluar'}
                {data?.transaction_type == 'retur' && 'Retur Ke Supplier'}
              </Grid>
              <Grid size={{ xs: 6, md: 4}}>
                Kondisi :
              </Grid>
              <Grid size={{ xs: 6, md: 8}}>
                {data?.tube_status == 'empty' && 'Kosong'}
                {data?.tube_status == 'filled' && 'Isi'}
                {data?.tube_status == 'broken' && 'Rusak'}
              </Grid>
              <Grid size={{ xs: 6, md: 4}}>
                Catatan :
              </Grid>
              <Grid size={{ xs: 6, md: 8}}>
                {data?.note}
              </Grid>
            </Grid>
            {checkPermission([], ['update-supplier-transaction']) && (
              <Box className="flex gap-1 mt-4">
                {!openAdd && (
                  <Button
                    size="small"
                    startIcon={<NiPlus />}
                    loading={isLoading}
                    loadingPosition="start"
                    variant="pastel"
                    color="primary"
                    onClick={() => setOpenAdd(true)}
                  >Tambah Item</Button>
                )}
                {openAdd && (
                  <Button
                    size="small"
                    startIcon={<NiCross />}
                    loading={isLoading}
                    loadingPosition="start"
                    variant="pastel"
                    color="warning"
                    onClick={() => setOpenAdd(false)}
                  >Tutup</Button>
                )}
                <Button
                  size="small"
                  startIcon={<NiPen />}
                  loading={isLoading}
                  loadingPosition="start"
                  variant="pastel"
                  color="info"
                  onClick={() => navigate(`/ubah-transaksi-supplier/${detailData?.id}`)}
                >Ubah</Button>
              </Box>
            )}
          </CardContent>
        </Card>
      </Grid>
      {openAdd && (
        <Grid size={12}>
          <Card>
            <CardContent>
              <Box className="flex flex-col gap-2 rounded-md">
                <Box className="flex flex-col justify-start gap-2 sm:gap-0 sm:flex-row sm:justify-between sm:items-center">
                  <Typography variant="h5">Tambah Item</Typography>
                  <Box className="flex items-center justify-between gap-1">
                    <FormControl className="outlined mb-0" variant="standard" size="small">
                      <Input
                        value={manualBarcode}
                        placeholder="Barcode"
                        onChange={(e) => setManualBarcode(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            if (manualBarcode != "" && manualBarcode != undefined) {
                              if (!checkBarcodeExists(manualBarcode)) {
                                setBarcodes(prev => [...prev, { id: crypto.randomUUID().toString(), value: manualBarcode }])
                              }
                              setManualBarcode("")
                            }
                          }
                        }}
                        disabled={isLoading}
                      />
                    </FormControl>
                    <Button
                      className="icon-only"
                      size="large"
                      color="primary"
                      variant="contained"
                      onClick={() => setScanPaused(!scanPaused)}
                      startIcon={<NiCamera size={"large"} />}
                      disabled={isLoading}
                    />
                  </Box>
                </Box>
                {barcodes.length > 0 && (
                  <Grid container spacing={2} className="mt-2">
                    {barcodes.map(item => {
                      let errExists = errorBarcodes.find(i => i.barcode == item.value)
                      return (
                        errExists ? (
                          <Tooltip title={errExists.message}>
                            <Chip key={item.id} variant="outlined" color="error" label={item.value} disabled={isLoading} onDelete={() => deleteBarcode(item.id)} />
                          </Tooltip>
                        ) : (
                          <Chip key={item.id} variant="outlined" label={item.value} disabled={isLoading} onDelete={() => deleteBarcode(item.id)} />
                        )
                      )
                    })}
                  </Grid>
                )}
              </Box>
            </CardContent>
            <CardActions className="justify-between">
              <Chip label={`Total: ${barcodes.length} item`} />
              <Button
                size="small"
                startIcon={<NiFloppyDisk />}
                loading={isLoading}
                disabled={barcodes.length == 0 || isLoading}
                loadingPosition="start"
                variant="pastel"
                color="primary"
                onClick={() => addItem()}
              >Simpan</Button>
            </CardActions>
          </Card>
        </Grid>
      )}
      <Grid size={12}>
        <DataGrid
          apiRef={apiRef}
          rows={detailData?.items || []}
          loading={isLoading}
          columns={columns}
          density="compact"
          initialState={{
            columns: { columnVisibilityModel: { id: false } }
          }}
          autosizeOnMount
          autosizeOptions={{
            includeOutliers: true,
            includeHeaders: true,
            expand: true
          }}
          getRowSpacing={getRowSpacing}
          rowHeight={68}
          columnHeaderHeight={32}
          disableRowSelectionOnClick
          className="full-page border-none"
          pagination
          paginationModel={paginationModel}
          onPaginationModelChange={(newModel) => setPaginationModel(newModel)}
          pageSizeOptions={[5,10,25,50,100]}
          slotProps={{
            panel: {
              className: "mt-1!",
            },
            main: {
              className: "overflow-visible",
            },
          }}
          slots={{
            columnSortedDescendingIcon: () => {
              return <NiArrowDown size={"small"}></NiArrowDown>;
            },
            columnSortedAscendingIcon: () => {
              return <NiArrowUp size={"small"}></NiArrowUp>;
            },
            columnFilteredIcon: () => {
              return <NiFilterPlus size={"small"}></NiFilterPlus>;
            },
            columnReorderIcon: () => {
              return <NiChevronLeftRightSmall size={"small"}></NiChevronLeftRightSmall>;
            },
            columnMenuIcon: () => {
              return <NiEllipsisVertical size={"small"}></NiEllipsisVertical>;
            },
            columnMenuSortAscendingIcon: NiArrowUp,
            columnMenuSortDescendingIcon: NiArrowDown,
            columnMenuFilterIcon: NiFilter,
            columnMenuHideIcon: NiEyeInactive,
            columnMenuClearIcon: NiCross,
            columnMenuManageColumnsIcon: NiCols,
            filterPanelDeleteIcon: NiCross,
            filterPanelRemoveAllIcon: NiBinEmpty,
            baseSelect: (props: any) => {
              const propsCasted = props as SelectProps;
              return (
                <FormControl size="small" variant="outlined">
                  <InputLabel>{props.label}</InputLabel>
                  <Select {...propsCasted} IconComponent={NiChevronDownSmall} MenuProps={{ className: "outlined" }} />
                </FormControl>
              );
            },
            quickFilterIcon: () => {
              return <NiSearch size={"medium"} />;
            },
            quickFilterClearIcon: () => {
              return <NiCross size={"medium"} />;
            },
            baseButton: (props) => {
              return <Button {...props} variant="pastel" color="grey"></Button>;
            },
            moreActionsIcon: () => {
              return <NiEllipsisVertical size={"medium"} />;
            },
          }}
          rowSelectionModel={rowSelectionModel}
          onRowSelectionModelChange={(rowSelectionModel: GridRowSelectionModel) => {
            setRowSelectionModel(rowSelectionModel);
          }}
          hideFooterSelectedRowCount
          showToolbar={false}
        />
      </Grid>
    </Grid>
	);
}
